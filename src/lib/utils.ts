import type { Cue, Unit } from "./types";

export function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function parseTimeToSeconds(timeStr: string): number {
  const parts = timeStr.split(":").map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

export function parseVTT(vttText: string): Cue[] {
  const cues: Cue[] = [];
  const lines = vttText.trim().split("\n");
  let i = 0;

  while (i < lines.length && !lines[i].includes("-->")) i++;

  while (i < lines.length) {
    const timeLine = lines[i];
    if (!timeLine.includes("-->")) {
      i++;
      continue;
    }

    const match = timeLine.match(
      /(\d{2}:\d{2}:\d{2}\.\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}\.\d{3})/
    );
    if (!match) {
      i++;
      continue;
    }

    const start = parseTimeToSeconds(match[1]);
    const end = parseTimeToSeconds(match[2]);
    i++;

    let text = "";
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].includes("-->")
    ) {
      text += (text ? " " : "") + lines[i].trim();
      i++;
    }

    if (text) {
      cues.push({ start, end, text });
    }

    while (i < lines.length && lines[i].trim() === "") i++;
  }

  return cues;
}

export function getVttPath(audioPath: string): string {
  return audioPath.replace(/\.mp3$/i, ".vtt");
}

export function sortUnits(units: Unit[]): Unit[] {
  return [...units].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function computeUnitSortOrder(name: string): number {
  const nameLower = name.toLowerCase();
  if (nameLower.includes("welcome")) {
    return -1;
  }
  if (nameLower.startsWith("workbook")) {
    const num = parseInt(nameLower.replace(/\D/g, "")) || 999;
    return 1000 + num;
  }
  const num = parseInt(nameLower.replace(/\D/g, "")) || 999;
  return num;
}

export const BOOK_COVER_CLASSES = [
  "book-cover-1",
  "book-cover-2",
  "book-cover-3",
  "book-cover-4",
  "book-cover-5",
  "book-cover-6",
  "book-cover-7",
];
