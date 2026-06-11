use std::fs::File;
use std::io::{Read, Seek, SeekFrom};
use std::path::PathBuf;
use std::thread;
use tauri::{AppHandle, Manager, State};
use tauri::path::BaseDirectory;

/// State shared with the frontend containing the local audio server port.
pub struct AudioServerState {
    pub port: u16,
}

/// Parse a Range header value like `bytes=start-end` or `bytes=start-`.
struct ByteRange {
    start: u64,
    end: u64,
}

fn parse_range(range_str: &str, file_size: u64) -> Option<ByteRange> {
    let range_str = range_str.strip_prefix("bytes=")?;
    let parts: Vec<&str> = range_str.splitn(2, '-').collect();
    if parts.len() != 2 {
        return None;
    }

    let start = parts[0].parse::<u64>().ok()?;
    let end = if parts[1].is_empty() {
        file_size.saturating_sub(1)
    } else {
        parts[1].parse::<u64>().ok()?.min(file_size.saturating_sub(1))
    };

    if start > end {
        return None;
    }

    Some(ByteRange { start, end })
}

/// Start a local HTTP server that serves audio files from the resource directory.
/// Supports HTTP Range requests required by the HTML5 <audio> element for seeking.
fn start_audio_server(app: AppHandle) -> u16 {
    let audio_dir = app
        .path()
        .resolve("audio", BaseDirectory::Resource)
        .unwrap_or_else(|_| PathBuf::from("audio"));

    let server = tiny_http::Server::http("127.0.0.1:0").expect("failed to start audio server");
    let port = server
        .server_addr()
        .to_ip()
        .map(|ip| ip.port())
        .unwrap_or(34567);

    thread::spawn(move || {
        for request in server.incoming_requests() {
            let url_path = request.url();
            // URL-decode percent-encoded characters (e.g., %20 -> space)
            let decoded_path = url_path.replace("%20", " ").replace("%2B", "+").replace("%2F", "/");
            // Strip optional leading `/audio/` so requests like
            // `/audio/Compulsory1/words/Unit 1.mp3` resolve correctly.
            let relative = decoded_path
                .trim_start_matches("/audio/")
                .trim_start_matches('/');

            let file_path = audio_dir.join(relative);

            // Security: prevent directory traversal
            if !file_path.starts_with(&audio_dir) {
                let _ = request.respond(
                    tiny_http::Response::from_string("Forbidden").with_status_code(403),
                );
                continue;
            }

            if !file_path.exists() {
                let _ = request.respond(
                    tiny_http::Response::from_string("Not found")
                        .with_status_code(404)
                        .with_header(
                            tiny_http::Header::from_bytes(&b"Content-Type"[..], &b"text/plain"[..])
                                .unwrap(),
                        ),
                );
                continue;
            }

            let metadata = match std::fs::metadata(&file_path) {
                Ok(m) => m,
                Err(_) => {
                    let _ = request.respond(
                        tiny_http::Response::from_string("Internal error").with_status_code(500),
                    );
                    continue;
                }
            };

            let file_size = metadata.len();
            let content_type = mime_guess::from_path(&file_path)
                .first_or_octet_stream()
                .to_string();

            let range_header = request
                .headers()
                .iter()
                .find(|h| h.field.equiv("range"))
                .map(|h| h.value.to_string());

            let mut response = if let Some(range_str) = range_header {
                if let Some(range) = parse_range(&range_str, file_size) {
                    let mut file = match File::open(&file_path) {
                        Ok(f) => f,
                        Err(_) => {
                            let _ = request.respond(
                                tiny_http::Response::from_string("Internal error")
                                    .with_status_code(500),
                            );
                            continue;
                        }
                    };

                    if file.seek(SeekFrom::Start(range.start)).is_err() {
                        let _ = request.respond(
                            tiny_http::Response::from_string("Internal error")
                                .with_status_code(500),
                        );
                        continue;
                    }

                    let length = range.end - range.start + 1;
                    let mut buffer = vec![0u8; length as usize];
                    if file.read_exact(&mut buffer).is_err() {
                        let _ = request.respond(
                            tiny_http::Response::from_string("Internal error")
                                .with_status_code(500),
                        );
                        continue;
                    }

                    let mut resp = tiny_http::Response::from_data(buffer)
                        .with_status_code(206);
                    let _ = resp.add_header(
                        tiny_http::Header::from_bytes(&b"Content-Range"[..], format!("bytes {}-{}/{}", range.start, range.end, file_size).as_bytes()).unwrap(),
                    );
                    let _ = resp.add_header(
                        tiny_http::Header::from_bytes(&b"Content-Length"[..], length.to_string().as_bytes()).unwrap(),
                    );
                    resp
                } else {
                    tiny_http::Response::from_string("Range Not Satisfiable").with_status_code(416)
                }
            } else {
                let content = match std::fs::read(&file_path) {
                    Ok(c) => c,
                    Err(_) => {
                        let _ = request.respond(
                            tiny_http::Response::from_string("Internal error")
                                .with_status_code(500),
                        );
                        continue;
                    }
                };
                let mut resp = tiny_http::Response::from_data(content);
                let _ = resp.add_header(
                    tiny_http::Header::from_bytes(&b"Content-Length"[..], file_size.to_string().as_bytes()).unwrap(),
                );
                resp
            };

            // Common headers
            let _ = response.add_header(
                tiny_http::Header::from_bytes(&b"Content-Type"[..], content_type.as_bytes())
                    .unwrap(),
            );
            let _ = response.add_header(
                tiny_http::Header::from_bytes(&b"Accept-Ranges"[..], &b"bytes"[..]).unwrap(),
            );
            let _ = response.add_header(
                tiny_http::Header::from_bytes(&b"Access-Control-Allow-Origin"[..], &b"*"[..])
                    .unwrap(),
            );

            let _ = request.respond(response);
        }
    });

    port
}

/// Expose the local audio server port to the frontend.
#[tauri::command]
fn get_audio_server_port(state: State<'_, AudioServerState>) -> u16 {
    state.port
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            let port = start_audio_server(app.handle().clone());
            app.manage(AudioServerState { port });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![get_audio_server_port])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
