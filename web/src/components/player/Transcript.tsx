import React, { useRef, useEffect } from "react";
import type { Cue } from "@/lib/types";
import { formatTime } from "@/lib/utils";

interface TranscriptProps {
  cues: Cue[];
  currentCueIndex: number;
  onSeekToCue: (cue: Cue) => void;
  maxHeight?: string;
}

export const Transcript = React.memo(function Transcript({
  cues,
  currentCueIndex,
  onSeekToCue,
  maxHeight = "240px",
}: TranscriptProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentCueIndex >= 0 && containerRef.current) {
      const el = containerRef.current.querySelector(
        `[data-cue-index="${currentCueIndex}"]`
      ) as HTMLElement | null;
      if (el) {
        const container = containerRef.current;
        const top =
          el.offsetTop -
          container.offsetTop -
          container.clientHeight / 2 +
          el.clientHeight / 2;
        container.scrollTo({ top, behavior: "smooth" });
      }
    }
  }, [currentCueIndex]);

  if (cues.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="mt-3 space-y-1 overflow-y-auto pr-2 animate-in fade-in slide-in-from-top-2 duration-200"
      style={{ maxHeight }}
    >
      {cues.map((cue, index) => {
        const isActive = index === currentCueIndex;
        return (
          <div
            key={index}
            data-cue-index={index}
            className={`flex items-start gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
              isActive
                ? "bg-[var(--terracotta-pale)]"
                : "hover:bg-[var(--paper-deep)]"
            }`}
          >
            <button
              onClick={() => onSeekToCue(cue)}
              className={`text-[11px] font-medium tabular-nums mt-0.5 flex-shrink-0 cursor-pointer hover:underline ${
                isActive ? "text-[var(--terracotta)]" : "text-[var(--ink-faint)]"
              }`}
            >
              {formatTime(cue.start)}
            </button>
            <button
              onClick={() => onSeekToCue(cue)}
              className={`text-[13px] leading-relaxed text-left flex-1 cursor-pointer ${
                isActive
                  ? "text-[var(--ink)] font-medium"
                  : "text-[var(--ink-muted)]"
              }`}
            >
              {cue.text}
            </button>
          </div>
        );
      })}
    </div>
  );
});
