"use client";

import { useState, useEffect } from "react";
import AudioPlayer from "@/components/AudioPlayer";

interface Book {
  id: number;
  name: string;
}

interface Unit {
  id: number;
  name: string;
}

interface Lesson {
  id: number;
  name: string;
  audio_path: string;
  type: string;
}

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<number | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<number | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  // Fetch Books
  useEffect(() => {
    fetch("/api/books")
      .then((res) => res.json())
      .then((data) => {
        setBooks(data);
        if (data.length > 0) setSelectedBook(data[0].id);
      });
  }, []);

  // Fetch Units when Book changes
  useEffect(() => {
    if (selectedBook) {
      fetch(`/api/units?bookId=${selectedBook}`)
        .then((res) => res.json())
        .then((data) => {
          setUnits(data);
          if (data.length > 0) {
            setSelectedUnit(data[0].id);
          } else {
            setSelectedUnit(null);
            setLessons([]);
            setSelectedLesson(null);
          }
        });
    }
  }, [selectedBook]);

  // Fetch Lessons when Unit changes
  useEffect(() => {
    if (selectedUnit === -1 && selectedBook) {
      // Special '单词' mode: fetch all word lessons for the book
      fetch(`/api/lessons?bookId=${selectedBook}&type=word`)
        .then((res) => res.json())
        .then((data) => {
          setLessons(data);
          setSelectedLesson(null);
        });
    } else if (selectedUnit && selectedUnit > 0) {
      fetch(`/api/lessons?unitId=${selectedUnit}`)
        .then((res) => res.json())
        .then((data) => {
          setLessons(data);
          setSelectedLesson(null);
        });
    }
  }, [selectedUnit, selectedBook]);

  const handleNextLesson = () => {
    if (!selectedLesson) return;
    const currentIndex = lessons.findIndex(l => l.id === selectedLesson.id);
    if (currentIndex >= 0 && currentIndex < lessons.length - 1) {
      setSelectedLesson(lessons[currentIndex + 1]);
    }
  };

  return (
    <main className="min-h-screen p-8 max-w-6xl mx-auto">
      <header className="mb-12 text-center">
        <h1 className="text-5xl font-bold mb-4 text-gradient">LingMaster</h1>
        <p className="text-gray-400">浸入式英语学习</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Sidebar: Books & Units */}
        <div className="md:col-span-3 space-y-6">
          {/* Books Dropdown */}
          <div className="space-y-2">
            <h2 className="text-xl font-semibold mb-4 px-2">选择教材</h2>
            <div className="relative">
              <select
                value={selectedBook || ""}
                onChange={(e) => setSelectedBook(Number(e.target.value))}
                className="w-full appearance-none bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 transition-colors cursor-pointer"
              >
                {books.map((book) => (
                  <option key={book.id} value={book.id} className="bg-gray-900 text-white">
                    {book.name}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* Units List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4 px-2">单元清单</h2>
            <div className="space-y-2 h-[calc(100vh-250px)] overflow-y-auto pr-2 custom-scrollbar">
              {units.map((unit) => (
                <button
                  key={unit.id}
                  onClick={() => setSelectedUnit(unit.id)}
                  className={`w-full text-left p-4 rounded-xl transition-all ${selectedUnit === unit.id
                    ? "glass accent-glow border-indigo-500/50 text-white"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                >
                  {unit.name}
                </button>
              ))}
              {units.length === 0 && (
                <p className="text-gray-500 text-sm px-2">该教材暂无单元数据</p>
              )}
              {/* 单词 entry at the bottom */}
              {units.length > 0 && (
                <>
                  <div className="border-t border-white/10 my-2"></div>
                  <button
                    onClick={() => setSelectedUnit(-1)}
                    className={`w-full text-left p-4 rounded-xl transition-all flex items-center gap-2 ${selectedUnit === -1
                      ? "glass accent-glow border-indigo-500/50 text-white"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                      }`}
                  >
                    <span className="text-lg">📖</span>
                    <span>单词</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="md:col-span-9 flex flex-col gap-6">
          {/* Player Area (Always visible if lesson selected, top priority) */}
          {selectedLesson && (
            <div className="order-1">
              <AudioPlayer lesson={selectedLesson} onNext={handleNextLesson} />
            </div>
          )}

          {/* Playlist / Lesson List */}
          <div className="glass rounded-3xl p-6 order-2">
            <h2 className="text-xl font-semibold mb-6 px-2 flex items-center gap-2">
              <span>播放列表</span>
              <span className="text-sm font-normal text-gray-400 bg-white/5 px-2 py-1 rounded-md">
                {lessons.length} tracks
              </span>
            </h2>
            <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar">
              {lessons.map((lesson, index) => (
                <button
                  key={lesson.id}
                  onClick={() => setSelectedLesson(lesson)}
                  className={`w-full flex items-center p-3 rounded-xl transition-all group ${selectedLesson?.id === lesson.id
                    ? "bg-indigo-500/20 text-white"
                    : "hover:bg-white/5 text-gray-400 hover:text-white"
                    }`}
                >
                  <span className="w-8 text-center text-sm opacity-50 mr-4">
                    {selectedLesson?.id === lesson.id ? (
                      <span className="animate-pulse">▶</span>
                    ) : (
                      index + 1
                    )}
                  </span>
                  <div className="flex-1 text-left">
                    <p className={`font-medium ${selectedLesson?.id === lesson.id ? "text-indigo-300" : ""}`}>
                      {lesson.name}
                    </p>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-white/5 uppercase tracking-wider opacity-60">
                    {lesson.type}
                  </span>
                </button>
              ))}
              {lessons.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  请选择一个单元以查看课程
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
