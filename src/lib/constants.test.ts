import {
  APP_DESCRIPTION,
  APP_FULL_TITLE,
  APP_TAGLINE,
  APP_TITLE,
  AUDIO_EXT,
  BOOK_COVER_CLASSES,
  DATA_JSON_PATH,
  DEFAULT_PLAYBACK_RATE,
  DESKTOP_AUDIO_BASE_URL,
  LOCALSTORAGE_PREFIX,
  PLAYBACK_SPEEDS,
  PROGRESS_FALLBACK_MAX,
  SAVE_POSITION_INTERVAL_MS,
  SCROLL_TO_CUE_DELAY_MS,
  SUBTITLE_EXT,
  TRANSCRIPT_MAX_HEIGHT,
  makeStorageKey,
} from "@/lib/constants";

describe("constants", () => {
  it("exposes app metadata", () => {
    expect(APP_TITLE).toBe("LingMaster");
    expect(APP_TAGLINE).toBe("浸入式英语学习");
    expect(APP_DESCRIPTION).toBe("以声音为媒介，重新发现英语之美");
    expect(APP_FULL_TITLE).toBe("LingMaster — 浸入式英语学习");
  });

  it("defines static paths and extensions", () => {
    expect(DATA_JSON_PATH).toBe("/data.json");
    expect(AUDIO_EXT).toBe(".mp3");
    expect(SUBTITLE_EXT).toBe(".vtt");
    expect(DESKTOP_AUDIO_BASE_URL).toBe("http://127.0.0.1");
  });

  it("builds storage keys with prefix", () => {
    expect(makeStorageKey("state")).toBe(`${LOCALSTORAGE_PREFIX}_state`);
    expect(makeStorageKey("unit", "12")).toBe(`${LOCALSTORAGE_PREFIX}_unit_12`);
    expect(makeStorageKey("pos", "99")).toBe(`${LOCALSTORAGE_PREFIX}_pos_99`);
  });

  it("exposes playback speeds with a sensible default", () => {
    expect(PLAYBACK_SPEEDS.length).toBeGreaterThan(0);
    expect(PLAYBACK_SPEEDS).toContain(DEFAULT_PLAYBACK_RATE);
  });

  it("exposes UX magic numbers", () => {
    expect(typeof SAVE_POSITION_INTERVAL_MS).toBe("number");
    expect(typeof SCROLL_TO_CUE_DELAY_MS).toBe("number");
    expect(typeof PROGRESS_FALLBACK_MAX).toBe("number");
    expect(TRANSCRIPT_MAX_HEIGHT).toBeTruthy();
  });

  it("keeps book cover classes in sync with CSS definitions", () => {
    expect(BOOK_COVER_CLASSES.length).toBe(7);
    BOOK_COVER_CLASSES.forEach((cls, index) => {
      expect(cls).toBe(`book-cover-${index + 1}`);
    });
  });
});
