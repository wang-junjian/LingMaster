import React from "react";
import type { PlayMode } from "@/lib/types";
import { UI } from "@/lib/uiStrings";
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
    <div className="flex items-center justify-center gap-5 w-full">
      {/* Core playback controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={onPrev}
          disabled={!isLoaded}
          className={`${s.nav} ${baseBtn} bg-[var(--terracotta)] text-white`}
          title={UI.player.prev}
          aria-label={UI.player.prev}
        >
          <PrevIcon className={s.icon} />
        </button>

        <button
          onClick={togglePlay}
          disabled={!isLoaded}
          className={`${s.play} ${baseBtn} bg-[var(--terracotta)] text-white shadow-md hover:shadow-lg`}
          aria-label={isPlaying ? UI.player.pause : UI.player.play}
        >
          {isPlaying ? (
            <PauseIcon className={s.playIcon} />
          ) : (
            <PlayIcon className={s.playIcon} />
          )}
        </button>

        <button
          onClick={onNext}
          disabled={!isLoaded}
          className={`${s.nav} ${baseBtn} bg-[var(--terracotta)] text-white`}
          title={UI.player.next}
          aria-label={UI.player.next}
        >
          <NextIcon className={s.icon} />
        </button>
      </div>

      <div className="w-px h-6 bg-[var(--ink-faint)]/20" aria-hidden="true" />

      {/* Playback settings */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setPlayMode((m) => (m === "sequence" ? "loop" : "sequence"))}
          className={`${s.nav} ${baseBtn} ${
            playMode === "loop"
              ? "bg-[var(--terracotta)] text-white"
              : "bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white"
          }`}
          title={playMode === "loop" ? UI.player.loopOn : UI.player.loopOff}
          aria-label={playMode === "loop" ? UI.player.loopOn : UI.player.loopOff}
          aria-pressed={playMode === "loop"}
        >
          <LoopIcon className={s.icon} />
        </button>

        <button
          onClick={cycleSpeed}
          className={`${s.nav} ${baseBtn} bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white`}
          title={UI.player.speedTitle}
          aria-label={UI.player.speedLabel(playbackRate)}
        >
          <span className={`${s.speed} font-bold tabular-nums`}>
            {playbackRate.toFixed(1)}x
          </span>
        </button>
      </div>

      {showRepeat && currentCueIndex >= 0 && (
        <>
          <div className="w-px h-6 bg-[var(--ink-faint)]/20" aria-hidden="true" />
          <button
            onClick={() => setIsRepeating((v) => !v)}
            className={`${s.nav} ${baseBtn} ${
              isRepeating
                ? "bg-[var(--terracotta)] text-white"
                : "bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white"
            }`}
            title={isRepeating ? UI.player.repeatOff : UI.player.repeatOnShort}
            aria-label={isRepeating ? UI.player.repeatOff : UI.player.repeatOnShort}
            aria-pressed={isRepeating}
          >
            <RepeatIcon className="w-3 h-3" />
          </button>
        </>
      )}
    </div>
  );
});
