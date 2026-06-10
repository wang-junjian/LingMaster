"use client";

import { useState, useEffect } from "react";
import AudioPlayer from "@/components/AudioPlayer";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { BookSelector } from "@/components/layout/BookSelector";
import { LessonCard } from "@/components/lesson/LessonCard";
import { useAppState } from "@/hooks/useAppState";
import type { AppData } from "@/lib/types";

export default function Home() {
  const [data, setData] = useState<AppData | null>(null);

  useEffect(() => {
    fetch("/data.json")
      .then((res) => res.json())
      .then((json: AppData) => setData(json));
  }, []);

  const {
    selectedBook,
    selectedUnit,
    selectedLesson,
    lessonAutoPlay,
    isBookModalOpen,
    units,
    lessons,
    selectedUnitName,
    setSelectedLesson,
    setLessonAutoPlay,
    setIsBookModalOpen,
    selectUnitLessons,
    handleBookChange,
    handlePrevLesson,
    handleNextLesson,
  } = useAppState(data);

  if (!data) {
    return (
      <main
        className="min-h-screen flex items-center justify-center"
        style={{ background: "var(--paper)" }}
      >
        <div className="text-[var(--ink-muted)] font-serif text-lg">
          加载中...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen" style={{ background: "var(--paper)" }}>
      <Header />

      <div className="px-8 max-w-7xl mx-auto pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar */}
          <Sidebar
            books={data.books}
            units={units}
            selectedBook={selectedBook}
            selectedUnit={selectedUnit}
            onOpenBookSelector={() => setIsBookModalOpen(true)}
            onSelectUnit={selectUnitLessons}
          />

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
              <AudioPlayer
                key={selectedLesson.id}
                lesson={selectedLesson}
                autoPlay={lessonAutoPlay}
                onPrev={handlePrevLesson}
                onNext={handleNextLesson}
              />
            )}

            {/* Lesson Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {lessons.map((lesson, index) => (
                <LessonCard
                  key={lesson.id}
                  lesson={lesson}
                  index={index}
                  active={selectedLesson?.id === lesson.id}
                  onClick={() => {
                    setLessonAutoPlay(true);
                    setSelectedLesson(lesson);
                  }}
                />
              ))}
              {lessons.length === 0 && (
                <div className="md:col-span-2 card-paper rounded-2xl p-12 text-center">
                  <p className="text-[var(--ink-faint)] font-serif text-lg">
                    请选择一个单元以查看课程
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Book Modal */}
      {isBookModalOpen && (
        <BookSelector
          books={data.books}
          selectedBook={selectedBook}
          onSelect={handleBookChange}
          onClose={() => setIsBookModalOpen(false)}
        />
      )}
    </main>
  );
}
