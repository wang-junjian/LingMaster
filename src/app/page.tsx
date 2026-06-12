"use client";

import { useState, useEffect } from "react";
import AudioPlayer from "@/components/player/AudioPlayer";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { BookSelector } from "@/components/layout/BookSelector";
import { LessonCard } from "@/components/lesson/LessonCard";
import { useAppState } from "@/hooks/useAppState";
import { loadDataJson, initDesktopAudio } from "@/lib/desktop";
import { UI } from "@/lib/uiStrings";
import type { AppData } from "@/lib/types";

function SkeletonCard() {
  return (
    <div className="card-paper rounded-2xl p-6 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-xl bg-[var(--paper-deep)] flex-shrink-0" />
        <div className="flex-1 space-y-3">
          <div className="h-4 bg-[var(--paper-deep)] rounded w-3/4" />
          <div className="h-3 bg-[var(--paper-deep)] rounded w-1/2" />
          <div className="h-2 bg-[var(--paper-deep)] rounded w-full mt-4" />
        </div>
      </div>
    </div>
  );
}

function SkeletonSidebar() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-14 bg-[var(--paper-deep)] rounded-xl" />
      <div className="h-4 bg-[var(--paper-deep)] rounded w-1/3 mt-4" />
      <div className="space-y-2 mt-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-10 bg-[var(--paper-deep)] rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initDesktopAudio().catch((err) => {
      console.error("Failed to init desktop audio:", err);
    });
    loadDataJson()
      .then((json: AppData) => setData(json))
      .catch((err) => {
        console.error("Failed to load data:", err);
        setError(err instanceof Error ? err.message : UI.errors.loadFailed);
      });
  }, []);

  const {
    selectedBook,
    selectedUnit,
    selectedLesson,
    lessonAutoPlay,
    isBookModalOpen,
    isFullscreenTranscript,
    units,
    lessons,
    selectedUnitName,
    setSelectedLesson,
    setLessonAutoPlay,
    setIsBookModalOpen,
    setIsFullscreenTranscript,
    selectUnitLessons,
    handleBookChange,
    handlePrevLesson,
    handleNextLesson,
  } = useAppState(data);

  if (error) {
    return (
      <main
        className="min-h-screen flex items-center justify-center px-4"
        style={{ background: "var(--paper)" }}
      >
        <div className="text-center max-w-md">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-[var(--ink)] font-serif text-xl font-bold mb-2">
            {UI.errors.loadFailed}
          </h2>
          <p className="text-[var(--ink-muted)] font-serif text-sm mb-4">
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-lg bg-[var(--terracotta)] text-white text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            {UI.errors.reload}
          </button>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main
        className="min-h-screen"
        style={{ background: "var(--paper)" }}
      >
        <Header />
        <div className="px-8 max-w-7xl mx-auto pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-3">
              <div className="sticky top-6">
                <SkeletonSidebar />
              </div>
            </div>
            <div className="lg:col-span-9 space-y-4">
              <div className="h-8 bg-[var(--paper-deep)] rounded w-1/4 animate-pulse" />
              <SkeletonCard />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-20 bg-[var(--paper-deep)] rounded-xl animate-pulse"
                  />
                ))}
              </div>
            </div>
          </div>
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
                  {selectedUnitName || UI.lesson.course}
                </h2>
                <p className="text-sm text-[var(--ink-faint)] mt-1">
                  {UI.lesson.courseCount(lessons.length)}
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
                isFullscreenTranscript={isFullscreenTranscript}
                onFullscreenTranscriptChange={setIsFullscreenTranscript}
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
                    {UI.lesson.selectUnitPrompt}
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
