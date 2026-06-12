import { makeStorageKey } from "@/lib/constants";
import type { Theme } from "@/lib/types";

export const VALID_THEMES: Theme[] = ["warm", "midnight", "moss", "ocean"];

export const DEFAULT_THEME: Theme = "warm";

export const THEME_STORAGE_KEY = makeStorageKey("theme");

export interface ThemeMeta {
  id: Theme;
  label: string;
  color: string;
}

export const THEME_META: ThemeMeta[] = [
  { id: "warm", label: "暖纸", color: "#f7f3ed" },
  { id: "midnight", label: "深夜", color: "#141820" },
  { id: "moss", label: "苔藓", color: "#f0f2ed" },
  { id: "ocean", label: "雾蓝", color: "#eef1f4" },
];

/**
 * Theme IDs serialized as a string, suitable for the inline layout script
 * that runs before React hydration.
 */
export const THEME_SCRIPT_THEME_LIST = VALID_THEMES.map((t) => `"${t}"`).join(", ");

/**
 * Validate that the theme metadata stays in sync with the supported themes.
 */
if (process.env.NODE_ENV !== "production") {
  const metaIds = new Set(THEME_META.map((t) => t.id));
  const missing = VALID_THEMES.filter((id) => !metaIds.has(id));
  if (missing.length > 0) {
    console.error(`THEME_META is missing entries for: ${missing.join(", ")}`);
  }
}
