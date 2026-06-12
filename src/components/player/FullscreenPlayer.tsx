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

const CONTROLS_HIDE_DELAY_MS = 3000;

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
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showList, setShowList] = useState(false);
  const [showControls, setShowControls] = useState(!isPlaying);

  useScrollToCue({
    containerRef: listRef,
    currentCueIndex,
    enabled: showList,
  });

  // Sync controls visibility with play state: always show when paused
  useEffect(() => {
    setShowControls(!isPlaying);
  }, [isPlaying]);

  // Hide controls after inactivity during playback
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseMove = () => {
      if (!isPlaying) return;
      setShowControls(true);
      if (controlsTimerRef.current) {
        clearTimeout(controlsTimerRef.current);
      }
      controlsTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, CONTROLS_HIDE_DELAY_MS);
    };

    container.addEventListener("mousemove", handleMouseMove);
    return () => {
      container.removeEventListener("mousemove", handleMouseMove);
      if (controlsTimerRef.current) {
        clearTimeout(controlsTimerRef.current);
      }
    };
  }, [isPlaying]);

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

  const controlsTransitionClass = showControls
    ? "opacity-100 translate-y-0 pointer-events-auto"
    : "opacity-0 -translate-y-4 pointer-events-none";

  const bottomControlsTransitionClass = showControls
    ? "opacity-100 translate-y-0 pointer-events-auto"
    : "opacity-0 translate-y-4 pointer-events-none";

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] flex flex-col"
      style={{ background: "var(--paper)" }}
      role="dialog"
      aria-modal="true"
      aria-label={UI.player.fullscreen}
    >
      {/* Top bar */}
      <div
        className={`flex items-center justify-between px-6 pt-4 pb-2 flex-shrink-0 gap-4 transition-all duration-500 ${controlsTransitionClass}`}
      >
        <h3 className="font-serif text-lg font-semibold text-[var(--ink-muted)] truncate">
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
          <span className="text-xs text-[var(--ink-faint)] font-medium tabular-nums whitespace-nowrap flex-shrink-0">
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
      <div
        className={`px-6 py-1 flex-shrink-0 transition-all duration-500 ${controlsTransitionClass}`}
      >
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
      <div
        className={`flex-shrink-0 flex justify-center pb-2 transition-all duration-500 ${bottomControlsTransitionClass}`}
      >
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
          className={`flex-shrink-0 max-h-[35vh] overflow-y-auto px-6 pb-4 border-t border-[var(--ink-faint)]/10 pt-3 animate-in fade-in slide-in-from-bottom-2 duration-200 transition-all duration-500 ${bottomControlsTransitionClass}`}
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
