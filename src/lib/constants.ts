/**
 * Application-level constants.
 *
 * This file is the single source of truth for shared strings, file paths,
 * localStorage key prefixes, and magic numbers used across the frontend.
 * When a value here is also referenced outside TypeScript (e.g. Cargo.toml),
 * keep the external copy manually in sync and document it with a comment.
 */

// App metadata
// NOTE: src-tauri/Cargo.toml's `description` field mirrors APP_FULL_TITLE.
export const APP_TITLE = "LingMaster";
export const APP_TAGLINE = "浸入式英语学习";
export const APP_DESCRIPTION = "以声音为媒介，重新发现英语之美";
export const APP_FULL_TITLE = `${APP_TITLE} — ${APP_TAGLINE}`;

// Static resource paths
export const DATA_JSON_PATH = "/data.json";

// File extensions
export const AUDIO_EXT = ".mp3";
export const SUBTITLE_EXT = ".vtt";

// Desktop audio server
export const DESKTOP_AUDIO_BASE_URL = "http://127.0.0.1";

// localStorage key namespace and helper
export const LOCALSTORAGE_PREFIX = "lingmaster";

export function makeStorageKey(...parts: string[]): string {
  return [LOCALSTORAGE_PREFIX, ...parts].join("_");
}

// Playback
export const PLAYBACK_SPEEDS = [0.8, 1.0, 1.2] as const;
export const DEFAULT_PLAYBACK_RATE = 1.0;

// Player timing / UX
export const SAVE_POSITION_INTERVAL_MS = 3000;
export const SCROLL_TO_CUE_DELAY_MS = 220;
export const TRANSCRIPT_MAX_HEIGHT = "240px";
export const PROGRESS_FALLBACK_MAX = 100;

// Visualizer animation delays used in AudioPlayer.
export const VISUALIZER_BAR_DELAYS_MS = [0, 150, 300] as const;

// Book cover gradient classes, cycled through when rendering book covers.
export const BOOK_COVER_CLASSES = [
  "book-cover-1",
  "book-cover-2",
  "book-cover-3",
  "book-cover-4",
  "book-cover-5",
  "book-cover-6",
  "book-cover-7",
];
