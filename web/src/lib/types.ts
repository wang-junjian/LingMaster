export type Theme = "warm" | "midnight" | "moss" | "ocean";

export type PlayMode = "sequence" | "loop";

export interface Book {
  id: number;
  name: string;
}

export interface Unit {
  id: number;
  book_id: number;
  name: string;
  sortOrder: number;
  isVirtual?: boolean;
}

export interface Lesson {
  id: number;
  unit_id: number;
  name: string;
  audio_path: string;
  type: string;
}

export interface AppData {
  books: Book[];
  units: Unit[];
  lessons: Lesson[];
}

export interface Cue {
  start: number;
  end: number;
  text: string;
}

export interface AudioPlayerLesson {
  id: number;
  name: string;
  audio_path: string;
}
