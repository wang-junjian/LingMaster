import { useState, useEffect, useMemo, useCallback } from "react";
import { makeStorageKey } from "@/lib/constants";
import type { AppData, Lesson } from "@/lib/types";

const STATE_KEY = makeStorageKey("state");

export function useAppState(data: AppData | null) {
  const [selectedBook, setSelectedBook] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<number | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [lessonAutoPlay, setLessonAutoPlay] = useState(true);
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isFullscreenTranscript, setIsFullscreenTranscript] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  // Initialize state from localStorage or defaults
  useEffect(() => {
    if (!data || hasInitialized) return;

    let restored = false;
    try {
      const saved = localStorage.getItem(STATE_KEY);
      if (saved) {
        const state = JSON.parse(saved);
        const bookExists = data.books.some((b) => b.id === state.selectedBook);

        // Migrate old -1 state to new virtual unit id
        let restoredUnit = state.selectedUnit;
        if (restoredUnit === -1 && state.selectedBook) {
          const virtualUnit = data.units.find(
            (u) => u.book_id === state.selectedBook && u.isVirtual
          );
          if (virtualUnit) restoredUnit = virtualUnit.id;
        }

        const unitExists = data.units.some((u) => u.id === restoredUnit);
        const lessonExists = data.lessons.some(
          (l) => l.id === state.selectedLessonId
        );

        if (bookExists) {
          setSelectedBook(state.selectedBook);
          if (unitExists) {
            setSelectedUnit(restoredUnit);
            if (lessonExists) {
              const lesson = data.lessons.find(
                (l) => l.id === state.selectedLessonId
              );
              if (lesson) setSelectedLesson(lesson);
            }
            restored = true;
          } else {
            const bookUnits = data.units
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

    if (!restored && data.books.length > 0) {
      const firstBookId = data.books[0].id;
      setSelectedBook(firstBookId);
      const firstUnit = data.units
        .filter((u) => u.book_id === firstBookId)
        .sort((a, b) => a.sortOrder - b.sortOrder)[0];
      setSelectedUnit(firstUnit?.id ?? null);
    }

    setHasInitialized(true);
  }, [data, hasInitialized]);

  // Persist selection state
  useEffect(() => {
    if (!data) return;
    const state = {
      selectedBook,
      selectedUnit,
      selectedLessonId: selectedLesson?.id ?? null,
    };
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch {
      // Ignore
    }
  }, [selectedBook, selectedUnit, selectedLesson, data]);

  // Persist last lesson per unit
  useEffect(() => {
    if (!data || !selectedUnit || !selectedLesson) return;
    try {
      localStorage.setItem(
        makeStorageKey("unit", String(selectedUnit)),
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

  // Get lessons for a unit
  const getUnitLessons = useCallback(
    (unitId: number): Lesson[] => {
      if (!data) return [];
      const unitData = data.units.find((u) => u.id === unitId);
      if (unitData?.isVirtual) {
        const unitIds = data.units
          .filter((u) => u.book_id === selectedBook && !u.isVirtual)
          .map((u) => u.id);
        return data.lessons
          .filter((l) => unitIds.includes(l.unit_id) && l.type === "word")
          .sort((a, b) => a.name.localeCompare(b.name));
      }
      return data.lessons
        .filter((l) => l.unit_id === unitId)
        .sort((a, b) => a.name.localeCompare(b.name));
    },
    [data, selectedBook]
  );

  const selectUnitLessons = useCallback(
    (unitId: number) => {
      setSelectedUnit(unitId);
      setLessonAutoPlay(false);
      if (!data) return;

      const unitLessons = getUnitLessons(unitId);

      // Try restore last lesson for this unit
      let targetLesson: Lesson | null = null;
      try {
        const saved = localStorage.getItem(makeStorageKey("unit", String(unitId)));
        if (saved) {
          const lessonId = parseInt(saved);
          targetLesson = unitLessons.find((l) => l.id === lessonId) ?? null;
        }
      } catch {
        // Ignore
      }

      if (!targetLesson && unitLessons.length > 0) {
        targetLesson = unitLessons[0];
      }

      setSelectedLesson(targetLesson);
    },
    [data, getUnitLessons]
  );

  const handleBookChange = useCallback(
    (bookId: number) => {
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
    },
    [data, selectUnitLessons]
  );

  // Current lessons for display
  const lessons = useMemo(() => {
    if (!data || !selectedBook || !selectedUnit) return [];
    return getUnitLessons(selectedUnit);
  }, [data, selectedBook, selectedUnit, getUnitLessons]);

  const handlePrevLesson = useCallback(() => {
    if (!selectedLesson) return;
    const currentIndex = lessons.findIndex((l) => l.id === selectedLesson.id);
    if (currentIndex >= 0) {
      const prevIndex = (currentIndex - 1 + lessons.length) % lessons.length;
      setLessonAutoPlay(true);
      setSelectedLesson(lessons[prevIndex]);
    }
  }, [selectedLesson, lessons]);

  const handleNextLesson = useCallback(() => {
    if (!selectedLesson) return;
    const currentIndex = lessons.findIndex((l) => l.id === selectedLesson.id);
    if (currentIndex >= 0) {
      const nextIndex = (currentIndex + 1) % lessons.length;
      setLessonAutoPlay(true);
      setSelectedLesson(lessons[nextIndex]);
    }
  }, [selectedLesson, lessons]);

  const selectedBookName = useMemo(() => {
    return data?.books.find((b) => b.id === selectedBook)?.name ?? "";
  }, [data, selectedBook]);

  const selectedUnitName = useMemo(() => {
    return data?.units.find((u) => u.id === selectedUnit)?.name ?? "";
  }, [data, selectedUnit]);

  return {
    selectedBook,
    selectedUnit,
    selectedLesson,
    lessonAutoPlay,
    isBookModalOpen,
    isFullscreenTranscript,
    units,
    lessons,
    selectedBookName,
    selectedUnitName,
    setSelectedBook,
    setSelectedUnit,
    setSelectedLesson,
    setLessonAutoPlay,
    setIsBookModalOpen,
    setIsFullscreenTranscript,
    selectUnitLessons,
    handleBookChange,
    handlePrevLesson,
    handleNextLesson,
  };
}
