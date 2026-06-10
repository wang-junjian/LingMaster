import React from "react";
import type { PlayMode } from "@/lib/types";
import {
  PlayIcon,
  PauseIcon,
  PrevIcon,
  NextIcon,
  LoopIcon,
} from "@/components/ui/Icon";

interface ControlsProps {
  isPlaying: boolean;
  isLoaded: boolean;
  playMode: PlayMode;
  playbackRate: number;
  isRepeating: boolean;
  currentCueIndex: number;
  togglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  setPlayMode: (mode: PlayMode | ((prev: PlayMode) => PlayMode)) => void;
  cycleSpeed: () => void;
  setIsRepeating: (value: boolean | ((prev: boolean) => boolean)) => void;
  size?: "sm" | "md";
  showRepeat?: boolean;
}

const sizeMap = {
  sm: {
    play: "w-8 h-8",
    nav: "w-8 h-8",
    icon: "w-3 h-3",
    playIcon: "w-3.5 h-3.5",
    speed: "text-[10px]",
  },
  md: {
    play: "w-12 h-12",
    nav: "w-10 h-10",
    icon: "w-4 h-4",
    playIcon: "w-5 h-5",
    speed: "text-xs",
  },
};

const baseBtn =
  "rounded-full flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed";

export const Controls = React.memo(function Controls({
  isPlaying,
  isLoaded,
  playMode,
  playbackRate,
  isRepeating,
  currentCueIndex,
  togglePlay,
  onPrev,
  onNext,
  setPlayMode,
  cycleSpeed,
  setIsRepeating,
  size = "md",
  showRepeat = false,
}: ControlsProps) {
  const s = sizeMap[size];

  return (
    <div className="flex items-center justify-between w-full">
      <button
        onClick={togglePlay}
        disabled={!isLoaded}
        className={`${s.play} ${baseBtn} bg-[var(--terracotta)] text-white shadow-md hover:shadow-lg`}
      >
        {isPlaying ? (
          <PauseIcon className={s.playIcon} />
        ) : (
          <PlayIcon className={s.playIcon} />
        )}
      </button>

      <div className="flex items-center gap-3">
        <button
          onClick={onPrev}
          disabled={!isLoaded}
          className={`${s.nav} ${baseBtn} bg-[var(--terracotta)] text-white`}
          title="上一首"
        >
          <PrevIcon className={s.icon} />
        </button>

        <button
          onClick={() => setPlayMode((m) => (m === "sequence" ? "loop" : "sequence"))}
          className={`${s.nav} ${baseBtn} ${
            playMode === "loop"
              ? "bg-[var(--terracotta)] text-white"
              : "bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white"
          }`}
          title={playMode === "loop" ? "单曲循环" : "顺序播放"}
        >
          <LoopIcon className={s.icon} />
        </button>

        <button
          onClick={onNext}
          disabled={!isLoaded}
          className={`${s.nav} ${baseBtn} bg-[var(--terracotta)] text-white`}
          title="下一首"
        >
          <NextIcon className={s.icon} />
        </button>

        <button
          onClick={cycleSpeed}
          className={`${s.nav} ${baseBtn} bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white`}
          title="切换速度 (S)"
        >
          <span className={`${s.speed} font-bold tabular-nums`}>
            {playbackRate.toFixed(1)}x
          </span>
        </button>

        {showRepeat && currentCueIndex >= 0 && (
          <button
            onClick={() => setIsRepeating((v) => !v)}
            className={`${s.nav} ${baseBtn} ${
              isRepeating
                ? "bg-[var(--terracotta)] text-white"
                : "bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white"
            }`}
            title={isRepeating ? "取消循环" : "循环该句"}
          >
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
});
