"use client";

import { useEffect, useState, useRef } from "react";
import { useAudioPlayer } from "@/hooks/useAudioPlayer";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useScrollToCue } from "@/hooks/useScrollToCue";
import { formatTime } from "@/lib/utils";
import { getAudioUrl, initDesktopAudio } from "@/lib/desktop";
import { SCROLL_TO_CUE_DELAY_MS } from "@/lib/constants";
import { UI } from "@/lib/uiStrings";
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
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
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

  useScrollToCue({
    containerRef: transcriptRef,
    currentCueIndex,
    enabled: showTranscript,
    delay: SCROLL_TO_CUE_DELAY_MS,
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

  // Initialize audio URL (desktop needs async HTTP server port)
  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      console.log("[AudioPlayer] Init desktop audio for:", lesson.audio_path);
      try {
        await initDesktopAudio();
        const url = getAudioUrl(lesson.audio_path);
        console.log("[AudioPlayer] Audio URL resolved:", url);
        if (!cancelled) {
          setAudioSrc(url);
        }
      } catch (err) {
        console.error("[AudioPlayer] Failed to init audio:", err);
        // Fallback to encoded path
        if (!cancelled) {
          setAudioSrc(encodeURI(lesson.audio_path));
        }
      }
    };
    init();
    return () => {
      cancelled = true;
    };
  }, [lesson.audio_path]);

  // Auto-focus player card on mount
  useEffect(() => {
    playerRef.current?.focus();
  }, []);

  return (
    <div className="space-y-4">
      {/* Player Card */}
      <div
        ref={playerRef}
        tabIndex={-1}
        role="region"
        aria-label={UI.player.region}
        className="card-paper rounded-2xl p-8 animate-in fade-in slide-in-from-bottom-4 duration-500 outline-none relative"
      >
        {/* Fullscreen button */}
        <button
          onClick={() => setIsFullscreenTranscript(true)}
          className="absolute top-4 right-4 w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer text-[var(--ink-faint)] hover:text-[var(--terracotta)] hover:bg-[var(--terracotta-pale)]"
          title={UI.player.fullscreenTitle}
          aria-label={UI.player.fullscreen}
        >
          <FullscreenIcon />
        </button>

        <audio
          ref={audioRef}
          src={audioSrc || ""}
          autoPlay={autoPlay && audioSrc !== null}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onError={(e) => {
            const audioEl = e.currentTarget;
            console.error("Audio load error:", {
              src: audioEl.src,
              error: audioEl.error?.code,
              message: audioEl.error?.message,
              networkState: audioEl.networkState,
              readyState: audioEl.readyState,
            });
          }}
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
          <div className="relative flex-shrink-0 w-20 h-20 rounded-xl bg-gradient-to-br from-[var(--terracotta)] to-[#a8492e] flex items-center justify-center shadow-lg" aria-hidden="true">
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
                : UI.player.loading}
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
                    aria-expanded={showTranscript}
                    aria-label={showTranscript ? UI.player.toggleTranscriptCollapse : UI.player.toggleTranscriptExpand}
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
                          {UI.player.ready}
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
                      title={isRepeating ? UI.player.repeatOff : UI.player.repeatOn}
                      aria-label={isRepeating ? UI.player.repeatOff : UI.player.repeatOn}
                      aria-pressed={isRepeating}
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

      {cues.length === 0 && (
        <div className="card-paper rounded-2xl p-8 text-center">
          <p className="text-[var(--ink-faint)] font-serif text-sm">
            {UI.player.subtitleLoading}
          </p>
        </div>
      )}
    </div>
  );
}
