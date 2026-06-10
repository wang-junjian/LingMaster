"use client";

import { useEffect, useState, useRef } from "react";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { formatTime, getVttPath } from "@/lib/utils";
import { Controls } from "@/components/player/Controls";
import { ProgressBar } from "@/components/player/ProgressBar";
import { Transcript } from "@/components/player/Transcript";
import { FullscreenPlayer } from "@/components/player/FullscreenPlayer";
import {
  FullscreenIcon,
  ChevronRightIcon,
  RepeatIcon,
} from "@/components/ui/Icon";

interface AudioPlayerProps {
  lesson: {
    id: number;
    name: string;
    audio_path: string;
  };
  autoPlay?: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export default function AudioPlayer({
  lesson,
  autoPlay = true,
  onPrev,
  onNext,
}: AudioPlayerProps) {
  const [showTranscript, setShowTranscript] = useState(false);
  const [isFullscreenTranscript, setIsFullscreenTranscript] = useState(false);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);

  const {
    audioRef,
    isPlaying,
    currentTime,
    duration,
    isLoaded,
    cues,
    playMode,
    playbackRate,
    isRepeating,
    currentCueIndex,
    cueProgress,
    currentCue,
    togglePlay,
    cycleSpeed,
    setPlayMode,
    setIsRepeating,
    handleSeek,
    seekToCue,
    handleTimeUpdate,
    handleLoadedMetadata,
    handleEnded,
    onPlay,
    onPause,
    savePosition,
  } = useAudioPlayer({
    lessonId: lesson.id,
    audioPath: lesson.audio_path,
    onNext,
  });

  // Keyboard shortcuts
  useKeyboardShortcuts(
    {
      Space: () => togglePlay(),
      ArrowLeft: () => onPrev(),
      ArrowRight: () => onNext(),
      ArrowUp: () => {
        if (isFullscreenTranscript) {
          // Handled by FullscreenPlayer internally
        } else {
          setShowTranscript((v) => !v);
        }
      },
      KeyL: () => {
        if (currentCueIndex >= 0) setIsRepeating((v) => !v);
      },
      KeyS: () => cycleSpeed(),
      KeyF: () => {
        if (cues.length > 0) setIsFullscreenTranscript((v) => !v);
      },
      Escape: () => {
        if (isFullscreenTranscript) setIsFullscreenTranscript(false);
      },
    },
    [
      togglePlay,
      onPrev,
      onNext,
      currentCueIndex,
      isFullscreenTranscript,
      cycleSpeed,
      cues.length,
      setIsRepeating,
    ]
  );

  // Auto-focus player card on mount
  useEffect(() => {
    playerRef.current?.focus();
  }, []);

  // Scroll transcript to current cue
  useEffect(() => {
    if (currentCueIndex >= 0 && transcriptRef.current) {
      const container = transcriptRef.current;
      const el = container.querySelector(
        `[data-cue-index="${currentCueIndex}"]`
      ) as HTMLElement | null;
      if (el) {
        const top =
          el.offsetTop -
          container.offsetTop -
          container.clientHeight / 2 +
          el.clientHeight / 2;
        container.scrollTo({ top, behavior: "smooth" });
      }
    }
  }, [currentCueIndex]);

  useEffect(() => {
    if (showTranscript && currentCueIndex >= 0) {
      const timer = setTimeout(() => {
        if (transcriptRef.current) {
          const container = transcriptRef.current;
          const el = container.querySelector(
            `[data-cue-index="${currentCueIndex}"]`
          ) as HTMLElement | null;
          if (el) {
            const top =
              el.offsetTop -
              container.offsetTop -
              container.clientHeight / 2 +
              el.clientHeight / 2;
            container.scrollTo({ top, behavior: "smooth" });
          }
        }
      }, 220);
      return () => clearTimeout(timer);
    }
  }, [showTranscript, currentCueIndex]);

  return (
    <div className="space-y-4">
      {/* Player Card */}
      <div
        ref={playerRef}
        tabIndex={-1}
        className="card-paper rounded-2xl p-8 animate-in fade-in slide-in-from-bottom-4 duration-500 outline-none relative"
      >
        {/* Fullscreen button */}
        <button
          onClick={() => setIsFullscreenTranscript(true)}
          className="absolute top-4 right-4 w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer text-[var(--ink-faint)] hover:text-[var(--terracotta)] hover:bg-[var(--terracotta-pale)]"
          title="全屏字幕 (F)"
        >
          <FullscreenIcon />
        </button>

        <audio
          ref={audioRef}
          src={lesson.audio_path}
          autoPlay={autoPlay}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => {
            handleEnded();
            savePosition();
          }}
          onPlay={onPlay}
          onPause={() => {
            onPause();
            savePosition();
          }}
        />

        <div className="flex items-start gap-6">
          {/* Album Art */}
          <div className="relative flex-shrink-0 w-20 h-20 rounded-xl bg-gradient-to-br from-[var(--terracotta)] to-[#a8492e] flex items-center justify-center shadow-lg">
            <span className="font-display text-3xl text-white/90">♪</span>
            {isPlaying && (
              <div className="absolute -bottom-1.5 -right-1.5 w-5 h-5 bg-[var(--sage)] rounded-full flex items-center justify-center shadow-md">
                <div className="flex gap-[2px] items-end h-2.5">
                  <span
                    className="w-[2px] bg-white rounded-full animate-[bounce_0.6s_ease-in-out_infinite]"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="w-[2px] bg-white rounded-full animate-[bounce_0.6s_ease-in-out_infinite]"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-[2px] bg-white rounded-full animate-[bounce_0.6s_ease-in-out_infinite]"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Info + Controls + Caption */}
          <div className="flex-1 min-w-0">
            <h3 className="font-serif text-lg font-semibold text-[var(--ink)] truncate mb-1">
              {lesson.name}
            </h3>
            <p className="text-sm text-[var(--ink-muted)] mb-5">
              {isLoaded
                ? `${formatTime(currentTime)} / ${formatTime(duration)}`
                : "加载中..."}
            </p>

            <div className="mb-5">
              <ProgressBar
                currentTime={currentTime}
                duration={duration}
                isLoaded={isLoaded}
                onSeek={handleSeek}
              />
            </div>

            <div className="flex items-center justify-between mb-5">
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
              />
            </div>

            {/* Current caption + transcript toggle */}
            {cues.length > 0 && (
              <div className="border-t border-[var(--ink-faint)]/10 pt-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowTranscript((v) => !v)}
                    className="flex-1 text-left group cursor-pointer flex items-center gap-2"
                  >
                    <ChevronRightIcon
                      className={`w-3.5 h-3.5 text-[var(--ink-faint)] flex-shrink-0 transition-transform duration-200 ${
                        showTranscript ? "rotate-90" : ""
                      }`}
                    />
                    <span className="text-[15px] leading-relaxed font-serif min-h-[1.75em]">
                      {currentCue ? (
                        <span className="animate-in fade-in duration-200">
                          <span className="text-[var(--terracotta)]">
                            {currentCue.text.slice(
                              0,
                              Math.floor(cueProgress * currentCue.text.length)
                            )}
                          </span>
                          <span className="text-[var(--ink-faint)]">
                            {currentCue.text.slice(
                              Math.floor(cueProgress * currentCue.text.length)
                            )}
                          </span>
                        </span>
                      ) : (
                        <span className="text-[var(--ink-faint)] italic">
                          准备就绪...
                        </span>
                      )}
                    </span>
                  </button>

                  {currentCueIndex >= 0 && (
                    <button
                      onClick={() => setIsRepeating((v) => !v)}
                      className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                        isRepeating
                          ? "bg-[var(--terracotta)] text-white shadow-sm"
                          : "text-[var(--ink-faint)] hover:text-[var(--terracotta)] hover:bg-[var(--terracotta-pale)]"
                      }`}
                      title={isRepeating ? "取消循环" : "循环播放该句"}
                    >
                      <RepeatIcon />
                    </button>
                  )}
                </div>

                {showTranscript && (
                  <div ref={transcriptRef}>
                    <Transcript
                      cues={cues}
                      currentCueIndex={currentCueIndex}
                      onSeekToCue={seekToCue}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Transcript Overlay */}
      {isFullscreenTranscript && cues.length > 0 && (
        <FullscreenPlayer
          lesson={lesson}
          cues={cues}
          currentCueIndex={currentCueIndex}
          cueProgress={cueProgress}
          currentCue={currentCue}
          currentTime={currentTime}
          duration={duration}
          isLoaded={isLoaded}
          isPlaying={isPlaying}
          isRepeating={isRepeating}
          playMode={playMode}
          playbackRate={playbackRate}
          togglePlay={togglePlay}
          onPrev={onPrev}
          onNext={onNext}
          handleSeek={handleSeek}
          seekToCue={seekToCue}
          setPlayMode={setPlayMode}
          setIsRepeating={setIsRepeating}
          cycleSpeed={cycleSpeed}
          onClose={() => setIsFullscreenTranscript(false)}
        />
      )}

      {getVttPath(lesson.audio_path) && cues.length === 0 && (
        <div className="card-paper rounded-2xl p-8 text-center">
          <p className="text-[var(--ink-faint)] font-serif text-sm">
            字幕加载中...
          </p>
        </div>
      )}
    </div>
  );
}
