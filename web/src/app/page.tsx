"use client";

import { useState, useEffect, useMemo } from "react";
import AudioPlayer from "@/components/AudioPlayer";
import { useTheme, type Theme } from "@/components/ThemeProvider";

interface Book {
  id: number;
  name: string;
}

interface Unit {
  id: number;
  book_id: number;
  name: string;
  sortOrder: number;
  isVirtual?: boolean;
}

interface Lesson {
  id: number;
  unit_id: number;
  name: string;
  audio_path: string;
  type: string;
}

interface AppData {
  books: Book[];
  units: Unit[];
  lessons: Lesson[];
}

const BOOK_COVER_CLASS = [
  "book-cover-1",
  "book-cover-2",
  "book-cover-3",
  "book-cover-4",
  "book-cover-5",
  "book-cover-6",
  "book-cover-7",
];

function LessonCard({
  lesson,
  index,
  active,
  onClick,
}: {
  lesson: Lesson;
  index: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`card-paper rounded-xl p-4 text-left transition-all duration-200 cursor-pointer group ${
        active ? "ring-1 ring-[var(--terracotta)] shadow-lg" : "hover:-translate-y-0.5"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-display font-semibold flex-shrink-0 ${
            active ? "bg-[var(--terracotta)] text-white" : "bg-[var(--paper-deep)] text-[var(--ink-muted)] group-hover:bg-[var(--terracotta-pale)] group-hover:text-[var(--terracotta)]"
          }`}
        >
          {active ? "▶" : index + 1}
        </div>
        <div className="min-w-0 flex-1">
          <p className={`text-sm font-medium truncate ${active ? "text-[var(--terracotta)]" : "text-[var(--ink-soft)]"}`}>
            {lesson.name}
          </p>
        </div>
        <span
          className={`text-[10px] px-2 py-0.5 rounded-full font-medium uppercase tracking-wider flex-shrink-0 ${
            lesson.type === "word"
              ? "bg-[var(--sage-pale)] text-[var(--sage)]"
              : "bg-[var(--terracotta-pale)] text-[var(--terracotta)]"
          }`}
        >
          {lesson.type === "word" ? "单词" : "课文"}
        </span>
      </div>
    </button>
  );
}

export default function Home() {
  const [data, setData] = useState<AppData | null>(null);
  const [selectedBook, setSelectedBook] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<number | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [lessonAutoPlay, setLessonAutoPlay] = useState(true);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  // Load data from JSON and restore state
  useEffect(() => {
    fetch("/data.json")
      .then((res) => res.json())
      .then((json: AppData) => {
        setData(json);

        // Try restore from localStorage
        let restored = false;
        try {
          const saved = localStorage.getItem("lingmaster_state");
          if (saved) {
            const state = JSON.parse(saved);
            const bookExists = json.books.some((b) => b.id === state.selectedBook);

            // Migrate old -1 state to new virtual unit id
            let selectedUnit = state.selectedUnit;
            if (selectedUnit === -1 && state.selectedBook) {
              const virtualUnit = json.units.find(
                (u) => u.book_id === state.selectedBook && u.isVirtual
              );
              if (virtualUnit) selectedUnit = virtualUnit.id;
            }

            const unitExists = json.units.some((u) => u.id === selectedUnit);
            const lessonExists = json.lessons.some((l) => l.id === state.selectedLessonId);

            if (bookExists) {
              setSelectedBook(state.selectedBook);
              if (unitExists) {
                setSelectedUnit(selectedUnit);
                if (lessonExists) {
                  const lesson = json.lessons.find((l) => l.id === state.selectedLessonId);
                  if (lesson) setSelectedLesson(lesson);
                }
                restored = true;
              } else {
                // Unit gone, pick first of book
                const bookUnits = json.units
                  .filter((u) => u.book_id === state.selectedBook)
                  .sort((a, b) => a.sortOrder - b.sortOrder);
                setSelectedUnit(bookUnits[0]?.id ?? null);
                restored = true;
              }
            }
          }
        } catch {
          // Ignore localStorage errors
        }

        // Fallback: first book, first unit
        if (!restored && json.books.length > 0) {
          const firstBookId = json.books[0].id;
          setSelectedBook(firstBookId);
          const firstUnit = json.units
            .filter((u) => u.book_id === firstBookId)
            .sort((a, b) => a.sortOrder - b.sortOrder)[0];
          setSelectedUnit(firstUnit?.id ?? null);
        }
      });
  }, []);

  // Persist selection state
  useEffect(() => {
    if (!data) return;
    const state = {
      selectedBook,
      selectedUnit,
      selectedLessonId: selectedLesson?.id ?? null,
    };
    localStorage.setItem("lingmaster_state", JSON.stringify(state));
  }, [selectedBook, selectedUnit, selectedLesson, data]);

  // Persist last lesson per unit
  useEffect(() => {
    if (!data || !selectedUnit || !selectedLesson) return;
    try {
      localStorage.setItem(
        `lingmaster_unit_${selectedUnit}`,
        String(selectedLesson.id)
      );
    } catch {
      // Ignore
    }
  }, [selectedUnit, selectedLesson, data]);

  // Filter units for selected book
  const units = useMemo(() => {
    if (!data || !selectedBook) return [];
    return data.units
      .filter((u) => u.book_id === selectedBook)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }, [data, selectedBook]);

  const selectUnitLessons = (unitId: number) => {
    setSelectedUnit(unitId);
    setLessonAutoPlay(false);
    if (!data) return;

    const unitData = data.units.find((u) => u.id === unitId);

    let unitLessons;
    if (unitData?.isVirtual) {
      const unitIds = data.units
        .filter((u) => u.book_id === selectedBook && !u.isVirtual)
        .map((u) => u.id);
      unitLessons = data.lessons
        .filter((l) => unitIds.includes(l.unit_id) && l.type === "word")
        .sort((a, b) => a.name.localeCompare(b.name));
    } else {
      unitLessons = data.lessons
        .filter((l) => l.unit_id === unitId)
        .sort((a, b) => a.name.localeCompare(b.name));
    }

    // Try restore last lesson for this unit
    let targetLesson: Lesson | null = null;
    try {
      const saved = localStorage.getItem(`lingmaster_unit_${unitId}`);
      if (saved) {
        const lessonId = parseInt(saved);
        targetLesson = unitLessons.find((l) => l.id === lessonId) ?? null;
      }
    } catch {
      // Ignore
    }

    // Fallback to first lesson
    if (!targetLesson && unitLessons.length > 0) {
      targetLesson = unitLessons[0];
    }

    setSelectedLesson(targetLesson);
  };

  const handleBookChange = (bookId: number) => {
    setSelectedBook(bookId);
    setIsBookModalOpen(false);
    if (data) {
      const bookUnits = data.units
        .filter((u) => u.book_id === bookId)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const firstUnit = bookUnits[0];
      if (firstUnit) {
        selectUnitLessons(firstUnit.id);
      } else {
        setSelectedUnit(null);
        setSelectedLesson(null);
      }
    }
  };

  // Filter lessons for selected unit
  const lessons = useMemo(() => {
    if (!data || !selectedBook) return [];
    const unitData = data.units.find((u) => u.id === selectedUnit);
    if (unitData?.isVirtual) {
      const unitIds = data.units
        .filter((u) => u.book_id === selectedBook && !u.isVirtual)
        .map((u) => u.id);
      return data.lessons
        .filter((l) => unitIds.includes(l.unit_id) && l.type === "word")
        .sort((a, b) => a.name.localeCompare(b.name));
    }
    if (selectedUnit && selectedUnit > 0) {
      return data.lessons
        .filter((l) => l.unit_id === selectedUnit)
        .sort((a, b) => a.name.localeCompare(b.name));
    }
    return [];
  }, [data, selectedUnit, selectedBook]);

  const handlePrevLesson = () => {
    if (!selectedLesson) return;
    const currentIndex = lessons.findIndex((l) => l.id === selectedLesson.id);
    if (currentIndex >= 0) {
      const prevIndex = (currentIndex - 1 + lessons.length) % lessons.length;
      setLessonAutoPlay(true);
      setSelectedLesson(lessons[prevIndex]);
    }
  };

  const handleNextLesson = () => {
    if (!selectedLesson) return;
    const currentIndex = lessons.findIndex((l) => l.id === selectedLesson.id);
    if (currentIndex >= 0) {
      const nextIndex = (currentIndex + 1) % lessons.length;
      setLessonAutoPlay(true);
      setSelectedLesson(lessons[nextIndex]);
    }
  };

  const selectedBookName = useMemo(() => {
    return data?.books.find((b) => b.id === selectedBook)?.name ?? "";
  }, [data, selectedBook]);

  const selectedUnitName = useMemo(() => {
    return data?.units.find((u) => u.id === selectedUnit)?.name ?? "";
  }, [data, selectedUnit]);

  if (!data) {
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ background: "var(--paper)" }}>
        <div className="text-[var(--ink-muted)] font-serif text-lg">加载中...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen" style={{ background: "var(--paper)" }}>
      {/* Header */}
      <header className="pt-10 pb-6 px-8 max-w-7xl mx-auto">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display text-5xl md:text-6xl text-[var(--ink)] tracking-tight leading-none">
              LingMaster
            </h1>
            <p className="font-serif text-[var(--ink-muted)] mt-3 text-lg tracking-wide">
              以声音为媒介，重新发现英语之美
            </p>
          </div>
          <div className="hidden md:flex items-end pb-1">
            {/* Theme switcher */}
            <div className="flex items-center gap-2">
              {([
                { id: "warm", label: "暖纸", color: "#f7f3ed" },
                { id: "midnight", label: "深夜", color: "#141820" },
                { id: "moss", label: "苔藓", color: "#f0f2ed" },
                { id: "ocean", label: "雾蓝", color: "#eef1f4" },
              ] as { id: Theme; label: string; color: string }[]).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`w-6 h-6 rounded-full border border-[var(--ink-faint)]/30 cursor-pointer transition-all hover:scale-110 ${
                    theme === t.id
                      ? "ring-2 ring-[var(--terracotta)] ring-offset-2 ring-offset-[var(--paper)]"
                      : ""
                  }`}
                  style={{ background: t.color }}
                  title={t.label}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Decorative line */}
        <div className="mt-8 h-px bg-gradient-to-r from-[var(--terracotta)]/30 via-[var(--ink-faint)]/20 to-transparent" />
      </header>

      {/* Main Content */}
      <div className="px-8 max-w-7xl mx-auto pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar: Units */}
          <div className="lg:col-span-3">
            <div className="sticky top-6">
              <button
                onClick={() => setIsBookModalOpen(true)}
                className="w-full mb-4 card-paper rounded-xl px-4 py-3 flex items-center gap-3 text-left cursor-pointer hover:shadow-lg transition-all"
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-display font-bold text-white flex-shrink-0 ${BOOK_COVER_CLASS[(data.books.findIndex((b) => b.id === selectedBook) ?? 0) % BOOK_COVER_CLASS.length]}`}>
                  {selectedBookName.slice(0, 2)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-sm font-semibold text-[var(--ink)] truncate">{selectedBookName}</p>
                  <p className="text-xs text-[var(--ink-faint)]">点击切换教材</p>
                </div>
                <svg className="w-4 h-4 text-[var(--ink-faint)] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <div className="flex items-center gap-2 mb-4">
                <div className="w-1 h-4 bg-[var(--terracotta)] rounded-full" />
                <h2 className="font-serif text-base font-semibold text-[var(--ink-muted)]">
                  单元列表
                </h2>
              </div>

              <div className="space-y-1 max-h-[calc(100vh-320px)] overflow-y-auto p-2">
                {units.map((unit) => (
                  <button
                    key={unit.id}
                    onClick={() => selectUnitLessons(unit.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl text-sm transition-all duration-200 cursor-pointer ${
                      selectedUnit === unit.id
                        ? "bg-[var(--terracotta-pale)] text-[var(--terracotta)] font-medium shadow-sm"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink-soft)] hover:bg-[var(--paper-deep)]"
                    }`}
                  >
                    {unit.name}
                  </button>
                ))}
                {units.filter((u) => !u.isVirtual).length === 0 && (
                  <p className="text-[var(--ink-faint)] text-sm px-4 py-3">该教材暂无单元数据</p>
                )}
              </div>
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-9 space-y-6">
            {/* Section Title */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[var(--ink)]">
                  {selectedUnitName || "课程"}
                </h2>
                <p className="text-sm text-[var(--ink-faint)] mt-1">
                  {lessons.length} 个音频课程
                </p>
              </div>
            </div>

            {/* Player */}
            {selectedLesson && (
              <AudioPlayer key={selectedLesson.id} lesson={selectedLesson} autoPlay={lessonAutoPlay} onPrev={handlePrevLesson} onNext={handleNextLesson} />
            )}

            {/* Lesson Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {lessons.map((lesson, index) => (
                <LessonCard
                  key={lesson.id}
                  lesson={lesson}
                  index={index}
                  active={selectedLesson?.id === lesson.id}
                  onClick={() => { setLessonAutoPlay(true); setSelectedLesson(lesson); }}
                />
              ))}
              {lessons.length === 0 && (
                <div className="md:col-span-2 card-paper rounded-2xl p-12 text-center">
                  <p className="text-[var(--ink-faint)] font-serif text-lg">请选择一个单元以查看课程</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Book Modal */}
      {isBookModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setIsBookModalOpen(false)}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-[var(--ink)]/40 backdrop-blur-sm" />

          {/* Modal Content */}
          <div
            className="relative bg-[var(--paper-warm)] rounded-2xl shadow-2xl w-full max-w-lg p-6 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6"
            >
              <h3 className="font-serif text-xl font-bold text-[var(--ink)]"
              >选择教材</h3
              >
              <button
                onClick={() => setIsBookModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--ink)] hover:bg-[var(--paper-deep)] transition-all cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Book Grid */}
            <div className="grid grid-cols-4 gap-4"
            >
              {data.books.map((book, index) => (
                <button
                  key={book.id}
                  onClick={() => handleBookChange(book.id)}
                  className={`relative rounded-xl overflow-hidden transition-all duration-200 cursor-pointer group ${
                    selectedBook === book.id
                      ? "ring-2 ring-[var(--terracotta)] ring-offset-2 ring-offset-[var(--paper-warm)] scale-105 shadow-lg"
                      : "hover:scale-105 shadow-md"
                  }`}
                >
                  <div className={`${BOOK_COVER_CLASS[index % BOOK_COVER_CLASS.length]} aspect-[3/4] flex flex-col items-center justify-center p-3`}
                  >
                    <span className="font-display text-2xl text-white/90 leading-tight"
                    >{book.name.slice(0, 2)}</span
                    >
                    <span className="text-[11px] text-white/70 mt-1 font-medium text-center leading-tight"
                    >{book.name}</span
                    >
                  </div>
                  {selectedBook === book.id && (
                    <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-[var(--terracotta)] rounded-full flex items-center justify-center"
                    >
                      <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 24 24"
                      >
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                      </svg>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
