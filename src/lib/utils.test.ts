import {
  formatTime,
  parseTimeToSeconds,
  parseVTT,
  getVttPath,
  computeUnitSortOrder,
} from "./utils";

describe("formatTime", () => {
  it("formats seconds to mm:ss", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(5)).toBe("0:05");
    expect(formatTime(65)).toBe("1:05");
    expect(formatTime(3661)).toBe("61:01");
  });

  it("handles edge cases", () => {
    expect(formatTime(-1)).toBe("0:00");
    expect(formatTime(NaN)).toBe("0:00");
    expect(formatTime(Infinity)).toBe("0:00");
  });
});

describe("parseTimeToSeconds", () => {
  it("parses HH:MM:SS.mmm format", () => {
    expect(parseTimeToSeconds("00:00:05.000")).toBe(5);
    expect(parseTimeToSeconds("00:01:05.000")).toBe(65);
    expect(parseTimeToSeconds("01:00:00.000")).toBe(3600);
  });

  it("parses MM:SS.mmm format", () => {
    expect(parseTimeToSeconds("01:05")).toBe(65);
    expect(parseTimeToSeconds("00:05")).toBe(5);
  });

  it("returns 0 for invalid input", () => {
    expect(parseTimeToSeconds("")).toBe(0);
    expect(parseTimeToSeconds("invalid")).toBe(0);
  });
});

describe("parseVTT", () => {
  it("parses valid VTT content", () => {
    const vtt = `WEBVTT

00:00:01.000 --> 00:00:04.000
Hello world

00:00:05.000 --> 00:00:08.000
Second cue`;

    const cues = parseVTT(vtt);
    expect(cues).toHaveLength(2);
    expect(cues[0]).toEqual({ start: 1, end: 4, text: "Hello world" });
    expect(cues[1]).toEqual({ start: 5, end: 8, text: "Second cue" });
  });

  it("returns empty array for empty input", () => {
    expect(parseVTT("")).toEqual([]);
    expect(parseVTT("WEBVTT")).toEqual([]);
  });

  it("skips invalid time lines", () => {
    const vtt = `WEBVTT

invalid line
00:00:01.000 --> 00:00:04.000
Valid cue`;

    const cues = parseVTT(vtt);
    expect(cues).toHaveLength(1);
    expect(cues[0].text).toBe("Valid cue");
  });
});

describe("getVttPath", () => {
  it("replaces .mp3 with .vtt", () => {
    expect(getVttPath("/audio/test.mp3")).toBe("/audio/test.vtt");
    expect(getVttPath("/audio/test.MP3")).toBe("/audio/test.vtt");
  });

  it("returns unchanged for non-mp3 paths", () => {
    expect(getVttPath("/audio/test.wav")).toBe("/audio/test.wav");
  });
});

describe("computeUnitSortOrder", () => {
  it("sorts Welcome Unit first", () => {
    expect(computeUnitSortOrder("Welcome Unit")).toBe(-1);
  });

  it("sorts regular units by number", () => {
    expect(computeUnitSortOrder("Unit 1")).toBe(1);
    expect(computeUnitSortOrder("Unit 10")).toBe(10);
  });

  it("sorts Workbook units after regular units", () => {
    expect(computeUnitSortOrder("Workbook U1")).toBe(1001);
    expect(computeUnitSortOrder("Workbook U10")).toBe(1010);
  });
});
