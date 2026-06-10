import React from "react";
import type { PlayMode } from "@/lib/types";
import {
  PlayIcon,
  PauseIcon,
  PrevIcon,
  NextIcon,
  LoopIcon,
  RepeatIcon,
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
        aria-label={isPlaying ? "暂停" : "播放"}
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
          aria-label="上一首"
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
          aria-label={playMode === "loop" ? "单曲循环" : "顺序播放"}
          aria-pressed={playMode === "loop"}
        >
          <LoopIcon className={s.icon} />
        </button>

        <button
          onClick={onNext}
          disabled={!isLoaded}
          className={`${s.nav} ${baseBtn} bg-[var(--terracotta)] text-white`}
          title="下一首"
          aria-label="下一首"
        >
          <NextIcon className={s.icon} />
        </button>

        <button
          onClick={cycleSpeed}
          className={`${s.nav} ${baseBtn} bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white`}
          title="切换速度 (S)"
          aria-label={`当前速度 ${playbackRate.toFixed(1)}x，点击切换`}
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
            aria-label={isRepeating ? "取消循环" : "循环该句"}
            aria-pressed={isRepeating}
          >
            <RepeatIcon className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
});
