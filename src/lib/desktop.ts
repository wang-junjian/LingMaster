import {
  DATA_JSON_PATH,
  DESKTOP_AUDIO_BASE_URL,
} from "@/lib/constants";
import { getVttPath } from "@/lib/utils";
import type { AppData } from "./types";

let audioBaseUrl: string | null = null;

/**
 * Detect if running inside a Tauri desktop environment.
 */
export function isDesktop(): boolean {
  return (
    typeof window !== "undefined" &&
    "__TAURI_INTERNALS__" in window
  );
}

/**
 * Initialize desktop audio by fetching the local HTTP server port from Rust.
 * Should be called once when the app mounts.
 */
export async function initDesktopAudio(): Promise<void> {
  if (!isDesktop() || audioBaseUrl !== null) return;

  try {
    const { invoke } = await import("@tauri-apps/api/core");
    const port = await invoke<number>("get_audio_server_port");
    audioBaseUrl = `${DESKTOP_AUDIO_BASE_URL}:${port}`;
  } catch (err) {
    console.error("Failed to initialize desktop audio:", err);
  }
}

/**
 * Load the application data JSON.
 * In desktop mode: Tauri's asset protocol serves dist/data.json directly.
 * In web mode: fetches from /data.json via HTTP.
 */
export async function loadDataJson(): Promise<AppData> {
  const res = await fetch(DATA_JSON_PATH);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`);
  }
  return res.json();
}

/**
 * Load VTT subtitle content for a given audio path.
 */
export async function loadVtt(audioPath: string): Promise<string> {
  const vttPath = getVttPath(audioPath);
  const url = audioBaseUrl ? `${audioBaseUrl}${encodeURI(vttPath)}` : encodeURI(vttPath);

  try {
    const res = await fetch(url);
    if (!res.ok) return "";
    return res.text();
  } catch {
    return "";
  }
}

/**
 * Convert an audio path to a playable URL.
 * In desktop mode: uses the local Rust HTTP server for streaming.
 * In web mode: returns the original HTTP path.
 */
export function getAudioUrl(audioPath: string): string {
  const encoded = encodeURI(audioPath);
  if (audioBaseUrl) {
    return `${audioBaseUrl}${encoded}`;
  }
  return encoded;
}
