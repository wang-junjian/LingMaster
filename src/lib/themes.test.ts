import {
  DEFAULT_THEME,
  THEME_META,
  THEME_STORAGE_KEY,
  VALID_THEMES,
} from "@/lib/themes";

describe("themes", () => {
  it("includes all supported themes", () => {
    expect(VALID_THEMES).toEqual([
      "warm",
      "midnight",
      "moss",
      "ocean",
    ]);
  });

  it("has a valid default theme", () => {
    expect(VALID_THEMES).toContain(DEFAULT_THEME);
  });

  it("uses the expected localStorage key", () => {
    expect(THEME_STORAGE_KEY).toBe("lingmaster_theme");
  });

  it("provides metadata for every valid theme", () => {
    const metaIds = THEME_META.map((t) => t.id);
    expect(metaIds.sort()).toEqual([...VALID_THEMES].sort());

    THEME_META.forEach((theme) => {
      expect(theme.label).toBeTruthy();
      expect(theme.color).toMatch(/^#/);
    });
  });

  it("does not contain duplicate theme entries", () => {
    const ids = THEME_META.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
