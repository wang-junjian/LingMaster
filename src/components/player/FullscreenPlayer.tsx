import React, { useRef, useEffect, useState } from "react";
import type { Cue, PlayMode } from "@/lib/types";
import { formatTime } from "@/lib/utils";
import { UI } from "@/lib/uiStrings";
import { useScrollToCue } from "@/hooks/useScrollToCue";
import { Controls } from "./Controls";
import { ProgressBar } from "./ProgressBar";
import { ChevronDownIcon, SmallCloseIcon } from "@/components/ui/Icon";

interface FullscreenPlayerProps {
  lesson: { id: number; name: string; audio_path: string };
  cues: Cue[];
  currentCueIndex: number;
  cueProgress: number;
  currentCue: Cue | null;
  currentTime: number;
  duration: number;
  isLoaded: boolean;
  isPlaying: boolean;
  isRepeating: boolean;
  playMode: PlayMode;
  playbackRate: number;
  togglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  handleSeek: (e: React.ChangeEvent<HTMLInputElement>) => void;
  seekToCue: (cue: Cue) => void;
  setPlayMode: (m: PlayMode | ((prev: PlayMode) => PlayMode)) => void;
  setIsRepeating: (v: boolean | ((prev: boolean) => boolean)) => void;
  cycleSpeed: () => void;
  onClose: () => void;
}

export const FullscreenPlayer = React.memo(function FullscreenPlayer({
  lesson,
  cues,
  currentCueIndex,
  cueProgress,
  currentCue,
  currentTime,
  duration,
  isLoaded,
  isPlaying,
  isRepeating,
  playMode,
  playbackRate,
  togglePlay,
  onPrev,
  onNext,
  handleSeek,
  seekToCue,
  setPlayMode,
  setIsRepeating,
  cycleSpeed,
  onClose,
}: FullscreenPlayerProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [showList, setShowList] = useState(false);

  useScrollToCue({
    containerRef: listRef,
    currentCueIndex,
    enabled: showList,
  });

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col"
      style={{ background: "var(--paper)" }}
      role="dialog"
      aria-modal="true"
      aria-label={UI.player.fullscreen}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 flex-shrink-0 gap-4">
        <h3 className="font-serif text-sm font-semibold text-[var(--ink-muted)] truncate">
          {lesson.name}
        </h3>

        <div className="flex items-center gap-2">
          <Controls
            isPlaying={isPlaying}
            isLoaded={isLoaded}
            playMode={playMode}
            playbackRate={playbackRate}
            isRepeating={isRepeating}
            currentCueIndex={currentCueIndex}
            togglePlay={togglePlay}
            onPrev={onPrev}
            onNext={onNext}
            setPlayMode={setPlayMode}
            cycleSpeed={cycleSpeed}
            setIsRepeating={setIsRepeating}
            size="sm"
            showRepeat
          />
          <div className="w-px h-5 bg-[var(--ink-faint)]/20 mx-1" />
          <span className="text-xs text-[var(--ink-faint)] font-medium tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--ink)] hover:bg-[var(--paper-deep)] transition-all cursor-pointer ml-1"
            title={UI.player.closeFullscreenTitle}
            aria-label={UI.player.closeFullscreen}
          >
            <SmallCloseIcon />
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-6 py-2 flex-shrink-0">
        <ProgressBar
          currentTime={currentTime}
          duration={duration}
          isLoaded={isLoaded}
          onSeek={handleSeek}
          showTimes={false}
        />
      </div>

      {/* Current cue — large, centered */}
      <div className="flex-1 flex items-center justify-center px-8 py-4 min-h-0">
        <p className="font-serif text-4xl md:text-5xl lg:text-6xl leading-relaxed text-center max-w-5xl">
          {currentCue ? (
            <>
              <span className="text-[var(--terracotta)]">
                {currentCue.text.slice(0, Math.floor(cueProgress * currentCue.text.length))}
              </span>
              <span className="text-[var(--ink-faint)]">
                {currentCue.text.slice(Math.floor(cueProgress * currentCue.text.length))}
              </span>
            </>
          ) : (
            <span className="text-[var(--ink-faint)] italic">{UI.player.ready}</span>
          )}
        </p>
      </div>

      {/* Toggle list */}
      <div className="flex-shrink-0 flex justify-center pb-2">
        <button
          onClick={() => setShowList((v) => !v)}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--terracotta)] hover:bg-[var(--paper-deep)] transition-all cursor-pointer"
          title={showList ? UI.player.toggleListCollapse : UI.player.toggleListExpand}
          aria-label={showList ? UI.player.toggleTranscriptCollapse : UI.player.toggleTranscriptExpand}
          aria-expanded={showList}
        >
          <ChevronDownIcon
            className={`w-4 h-4 transition-transform duration-200 ${showList ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {/* Transcript list */}
      {showList && (
        <div
          ref={listRef}
          role="region"
          aria-label={UI.player.transcriptRegion}
          className="flex-shrink-0 max-h-[35vh] overflow-y-auto px-6 pb-4 border-t border-[var(--ink-faint)]/10 pt-3 animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          <div className="max-w-4xl mx-auto space-y-1">
            {cues.map((cue, index) => {
              const isActive = index === currentCueIndex;
              return (
                <div
                  key={index}
                  data-cue-index={index}
                  className={`flex items-start gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-[var(--terracotta-pale)]"
                      : "hover:bg-[var(--paper-deep)]"
                  }`}
                >
                  <button
                    onClick={() => seekToCue(cue)}
                    className={`text-xs font-medium tabular-nums mt-0.5 flex-shrink-0 cursor-pointer hover:underline ${
                      isActive ? "text-[var(--terracotta)]" : "text-[var(--ink-faint)]"
                    }`}
                    aria-label={UI.player.jumpTo(formatTime(cue.start))}
                  >
                    {formatTime(cue.start)}
                  </button>
                  <button
                    onClick={() => seekToCue(cue)}
                    className={`text-sm leading-relaxed text-left flex-1 cursor-pointer ${
                      isActive ? "text-[var(--ink)] font-medium" : "text-[var(--ink-muted)]"
                    }`}
                    aria-current={isActive ? "true" : undefined}
                  >
                    {cue.text}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
