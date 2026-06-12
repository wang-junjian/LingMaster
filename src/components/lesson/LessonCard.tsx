import React from "react";
import type { Lesson } from "@/lib/types";
import { UI } from "@/lib/uiStrings";

interface LessonCardProps {
  lesson: Lesson;
  index: number;
  active: boolean;
  onClick: () => void;
}

export const LessonCard = React.memo(function LessonCard({
  lesson,
  index,
  active,
  onClick,
}: LessonCardProps) {
  return (
    <button
      onClick={onClick}
      className={`card-paper rounded-xl p-4 text-left transition-all duration-200 cursor-pointer group ${
        active
          ? "ring-1 ring-[var(--terracotta)] shadow-lg"
          : "hover:-translate-y-0.5"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-display font-semibold flex-shrink-0 ${
            active
              ? "bg-[var(--terracotta)] text-white"
              : "bg-[var(--paper-deep)] text-[var(--ink-muted)] group-hover:bg-[var(--terracotta-pale)] group-hover:text-[var(--terracotta)]"
          }`}
        >
          {active ? UI.lesson.playIcon : index + 1}
        </div>
        <div className="min-w-0 flex-1">
          <p
            className={`text-sm font-medium truncate ${
              active ? "text-[var(--terracotta)]" : "text-[var(--ink-soft)]"
            }`}
          >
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
          {lesson.type === "word" ? UI.lesson.wordBadge : UI.lesson.textBadge}
        </span>
      </div>
    </button>
  );
});
