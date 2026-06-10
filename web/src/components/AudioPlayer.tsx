"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";

interface Cue {
  start: number;
  end: number;
  text: string;
}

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

function getVttPath(audioPath: string): string {
  return audioPath.replace(/\.mp3$/i, ".vtt");
}

type PlayMode = "sequence" | "loop";

const SPEEDS = [0.8, 1.0, 1.2];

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
  showList: boolean;
  setShowList: (v: boolean | ((prev: boolean) => boolean)) => void;
  onClose: () => void;
}

function FullscreenPlayer({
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
  showList,
  setShowList,
  onClose,
}: FullscreenPlayerProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showList && currentCueIndex >= 0 && listRef.current) {
      const el = listRef.current.querySelector(
        `[data-cue-index="${currentCueIndex}"]`
      ) as HTMLElement | null;
      if (el) {
        const container = listRef.current;
        const top =
          el.offsetTop -
          container.offsetTop -
          container.clientHeight / 2 +
          el.clientHeight / 2;
        container.scrollTo({ top, behavior: "smooth" });
      }
    }
  }, [showList, currentCueIndex]);

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col"
      style={{ background: "var(--paper)" }}
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3 flex-shrink-0 gap-4">
        <h3 className="font-serif text-sm font-semibold text-[var(--ink-muted)]">
          {lesson.name}
        </h3>

        <div className="flex items-center gap-2">
          <button
            onClick={togglePlay}
            disabled={!isLoaded}
            className="w-8 h-8 rounded-full bg-[var(--terracotta)] text-white flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-40"
          >
            {isPlaying ? (
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
          <button
            onClick={onPrev}
            disabled={!isLoaded}
            className="w-8 h-8 rounded-full bg-[var(--terracotta)] text-white flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-40"
          >
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
            </svg>
          </button>
          <button
            onClick={onNext}
            disabled={!isLoaded}
            className="w-8 h-8 rounded-full bg-[var(--terracotta)] text-white flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-40"
          >
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
            </svg>
          </button>
          <button
            onClick={() => setPlayMode((m) => (m === "sequence" ? "loop" : "sequence"))}
            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all ${
              playMode === "loop"
                ? "bg-[var(--terracotta)] text-white"
                : "bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white"
            }`}
          >
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
            </svg>
          </button>
          <button
            onClick={cycleSpeed}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white"
            title="切换速度 (S)"
          >
            {playbackRate.toFixed(1)}x
          </button>
          {currentCueIndex >= 0 && (
            <button
              onClick={() => setIsRepeating((v) => !v)}
              className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all ${
                isRepeating
                  ? "bg-[var(--terracotta)] text-white"
                  : "bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white"
              }`}
              title={isRepeating ? "取消循环" : "循环该句"}
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          )}
          <div className="w-px h-5 bg-[var(--ink-faint)]/20 mx-1" />
          <span className="text-xs text-[var(--ink-faint)] font-medium tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--ink)] hover:bg-[var(--paper-deep)] transition-all cursor-pointer ml-1"
            title="关闭 (F)"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-6 py-2 flex-shrink-0">
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          onChange={handleSeek}
          className="progress-track"
          disabled={!isLoaded}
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
            <span className="text-[var(--ink-faint)] italic">准备就绪...</span>
          )}
        </p>
      </div>

      {/* Toggle list */}
      <div className="flex-shrink-0 flex justify-center pb-2">
        <button
          onClick={() => setShowList((v) => !v)}
          className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ink-faint)] hover:text-[var(--terracotta)] hover:bg-[var(--paper-deep)] transition-all cursor-pointer"
          title={showList ? "收起列表" : "展开列表"}
        >
          <svg
            className={`w-4 h-4 transition-transform duration-200 ${showList ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Transcript list */}
      {showList && (
        <div
          ref={listRef}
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
                  >
                    {formatTime(cue.start)}
                  </button>
                  <button
                    onClick={() => seekToCue(cue)}
                    className={`text-sm leading-relaxed text-left flex-1 cursor-pointer ${
                      isActive ? "text-[var(--ink)] font-medium" : "text-[var(--ink-muted)]"
                    }`}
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
}

function formatTime(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function parseTimeToSeconds(timeStr: string): number {
  const parts = timeStr.split(":").map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 0;
}

function parseVTT(vttText: string): Cue[] {
  const cues: Cue[] = [];
  const lines = vttText.trim().split("\n");
  let i = 0;

  while (i < lines.length && !lines[i].includes("-->")) i++;

  while (i < lines.length) {
    const timeLine = lines[i];
    if (!timeLine.includes("-->")) {
      i++;
      continue;
    }

    const match = timeLine.match(
      /(\d{2}:\d{2}:\d{2}\.\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}\.\d{3})/
    );
    if (!match) {
      i++;
      continue;
    }

    const start = parseTimeToSeconds(match[1]);
    const end = parseTimeToSeconds(match[2]);
    i++;

    let text = "";
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].includes("-->")
    ) {
      text += (text ? " " : "") + lines[i].trim();
      i++;
    }

    if (text) {
      cues.push({ start, end, text });
    }

    while (i < lines.length && lines[i].trim() === "") i++;
  }

  return cues;
}

export default function AudioPlayer({
  lesson,
  autoPlay = true,
  onPrev,
  onNext,
}: AudioPlayerProps) {
  const [playMode, setPlayMode] = useState<PlayMode>("sequence");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [cues, setCues] = useState<Cue[]>([]);
  const [showTranscript, setShowTranscript] = useState(false);
  const [isRepeating, setIsRepeating] = useState(false);
  const [isFullscreenTranscript, setIsFullscreenTranscript] = useState(false);
  const [fsShowList, setFsShowList] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const activeCueRef = useRef<number>(-1);
  const lastSaveRef = useRef(0);
  const playerRef = useRef<HTMLDivElement>(null);

  // Load VTT inferred from audio_path
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const vttPath = getVttPath(lesson.audio_path);
      try {
        const r = await fetch(vttPath);
        if (!r.ok) {
          if (!cancelled) setCues([]);
          return;
        }
        const text = await r.text();
        if (!cancelled) setCues(parseVTT(text));
      } catch {
        if (!cancelled) setCues([]);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [lesson.audio_path]);

  // Compute current cue index — keep previous during silent gaps
  const currentCueIndex = useMemo(() => {
    if (cues.length === 0) {
      activeCueRef.current = -1;
      return -1;
    }
    const found = cues.findIndex(
      (c) => currentTime >= c.start && currentTime < c.end
    );
    if (found >= 0) {
      activeCueRef.current = found;
      return found;
    }
    if (currentTime < cues[0].start) {
      activeCueRef.current = -1;
      return -1;
    }
    return activeCueRef.current;
  }, [currentTime, cues]);

  function scrollToCue(index: number) {
    const container = transcriptRef.current;
    if (!container) return;
    const el = container.querySelector(
      `[data-cue-index="${index}"]`
    ) as HTMLElement | null;
    if (!el) return;
    const top =
      el.offsetTop -
      container.offsetTop -
      container.clientHeight / 2 +
      el.clientHeight / 2;
    container.scrollTo({ top, behavior: "smooth" });
  }

  useEffect(() => {
    if (currentCueIndex >= 0) {
      scrollToCue(currentCueIndex);
    }
  }, [currentCueIndex]);

  useEffect(() => {
    if (showTranscript && currentCueIndex >= 0) {
      const timer = setTimeout(() => {
        scrollToCue(currentCueIndex);
      }, 220);
      return () => clearTimeout(timer);
    }
  }, [showTranscript, currentCueIndex]);

  const currentCue =
    currentCueIndex >= 0 && cues[currentCueIndex]
      ? cues[currentCueIndex]
      : null;

  const cueProgress = useMemo(() => {
    if (!currentCue) return 0;
    if (currentTime <= currentCue.start) return 0;
    if (currentTime >= currentCue.end) return 1;
    return (currentTime - currentCue.start) / (currentCue.end - currentCue.start);
  }, [currentTime, currentCue]);

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
  }, [isPlaying]);

  const cycleSpeed = useCallback(() => {
    setPlaybackRate((prev) => {
      const idx = SPEEDS.indexOf(prev);
      return SPEEDS[(idx + 1) % SPEEDS.length];
    });
  }, []);

  // Sync playbackRate to audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Reset sentence repeat when lesson changes
  useEffect(() => {
    setIsRepeating(false);
  }, [lesson.id]);

  // Auto-focus player card on mount
  useEffect(() => {
    playerRef.current?.focus();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when typing in inputs
      const target = e.target as HTMLElement;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target.isContentEditable
      ) {
        return;
      }

      switch (e.code) {
        case "Space":
          e.preventDefault();
          togglePlay();
          break;
        case "ArrowLeft":
          e.preventDefault();
          onPrev();
          break;
        case "ArrowRight":
          e.preventDefault();
          onNext();
          break;
        case "ArrowUp":
          e.preventDefault();
          if (isFullscreenTranscript) {
            setFsShowList((v) => !v);
          } else {
            setShowTranscript((v) => !v);
          }
          break;
        case "KeyL":
          e.preventDefault();
          if (currentCueIndex >= 0) setIsRepeating((v) => !v);
          break;
        case "KeyS":
          e.preventDefault();
          cycleSpeed();
          break;
        case "KeyF":
          e.preventDefault();
          if (cues.length > 0) setIsFullscreenTranscript((v) => !v);
          break;
        case "Escape":
          if (isFullscreenTranscript) {
            e.preventDefault();
            setIsFullscreenTranscript(false);
          }
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [togglePlay, onPrev, onNext, currentCueIndex, isFullscreenTranscript, cycleSpeed, cues.length]);

  const savePosition = useCallback(() => {
    if (audioRef.current) {
      localStorage.setItem(
        `lingmaster_pos_${lesson.id}`,
        String(audioRef.current.currentTime)
      );
    }
  }, [lesson.id]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const t = audioRef.current.currentTime;
      setCurrentTime(t);
      // Throttled save (every 3 seconds)
      const now = Date.now();
      if (now - lastSaveRef.current > 3000) {
        lastSaveRef.current = now;
        savePosition();
      }
      // Sentence repeat: jump back when reaching the current cue end
      if (isRepeating && currentCueIndex >= 0 && cues[currentCueIndex]) {
        const cue = cues[currentCueIndex];
        if (t >= cue.end) {
          audioRef.current.currentTime = cue.start;
        }
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
      setIsLoaded(true);
      audioRef.current.playbackRate = playbackRate;
      // Restore last position
      try {
        const saved = localStorage.getItem(`lingmaster_pos_${lesson.id}`);
        if (saved) {
          const pos = parseFloat(saved);
          if (pos > 0 && pos < audioRef.current.duration) {
            audioRef.current.currentTime = pos;
            setCurrentTime(pos);
          }
        }
      } catch {
        // Ignore localStorage errors
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const seekToCue = (cue: Cue) => {
    if (audioRef.current) {
      audioRef.current.currentTime = cue.start;
      setCurrentTime(cue.start);
      audioRef.current.play().catch(() => {});
    }
  };

  const handleEnded = () => {
    if (playMode === "loop") {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    } else {
      onNext();
    }
  };

  return (
    <div className="space-y-4">
      {/* Player Card with embedded transcript */}
      <div ref={playerRef} tabIndex={-1} className="card-paper rounded-2xl p-8 animate-in fade-in slide-in-from-bottom-4 duration-500 outline-none relative">
        {/* Fullscreen button */}
        <button
          onClick={() => setIsFullscreenTranscript(true)}
          className="absolute top-4 right-4 w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer text-[var(--ink-faint)] hover:text-[var(--terracotta)] hover:bg-[var(--terracotta-pale)]"
          title="全屏字幕 (F)"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        </button>

        <audio
          ref={audioRef}
          src={lesson.audio_path}
          autoPlay={autoPlay}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => { handleEnded(); savePosition(); }}
          onPlay={() => setIsPlaying(true)}
          onPause={() => { setIsPlaying(false); savePosition(); }}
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

          {/* Info + Controls + Current Caption */}
          <div className="flex-1 min-w-0">
            <h3 className="font-serif text-lg font-semibold text-[var(--ink)] truncate mb-1">
              {lesson.name}
            </h3>
            <p className="text-sm text-[var(--ink-muted)] mb-5">
              {isLoaded
                ? `${formatTime(currentTime)} / ${formatTime(duration)}`
                : "加载中..."}
            </p>

            {/* Progress bar */}
            <div className="mb-5">
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="progress-track"
                disabled={!isLoaded}
              />
              <div className="flex justify-between mt-1.5">
                <span className="text-xs text-[var(--ink-faint)] font-medium tabular-nums">
                  {formatTime(currentTime)}
                </span>
                <span className="text-xs text-[var(--ink-faint)] font-medium tabular-nums">
                  {formatTime(duration)}
                </span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-between mb-5">
              <button
                onClick={togglePlay}
                disabled={!isLoaded}
                className="w-12 h-12 rounded-full bg-[var(--terracotta)] text-white flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isPlaying ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5 ml-0.5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={onPrev}
                  disabled={!isLoaded}
                  className="w-10 h-10 rounded-full bg-[var(--terracotta)] text-white flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  title="上一首"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                  </svg>
                </button>

                <button
                  onClick={() =>
                    setPlayMode((m) => (m === "sequence" ? "loop" : "sequence"))
                  }
                  className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all ${
                    playMode === "loop"
                      ? "bg-[var(--terracotta)] text-white"
                      : "bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white"
                  }`}
                  title={playMode === "loop" ? "单曲循环" : "顺序播放"}
                >
                  {playMode === "loop" ? (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
                    </svg>
                  ) : (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
                    </svg>
                  )}
                </button>

                <button
                  onClick={onNext}
                  disabled={!isLoaded}
                  className="w-10 h-10 rounded-full bg-[var(--terracotta)] text-white flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  title="下一首"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                  </svg>
                </button>

                <button
                  onClick={cycleSpeed}
                  className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all bg-[var(--paper-deep)] text-[var(--ink-muted)] hover:bg-[var(--terracotta)] hover:text-white"
                  title="切换速度 (S)"
                >
                  <span className="text-xs font-bold tabular-nums">{playbackRate.toFixed(1)}x</span>
                </button>
              </div>
            </div>

            {/* Current caption + transcript toggle */}
            {cues.length > 0 && (
              <div className="border-t border-[var(--ink-faint)]/10 pt-4">
                {/* Caption line — click to expand/collapse */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowTranscript((v) => !v)}
                    className="flex-1 text-left group cursor-pointer flex items-center gap-2"
                  >
                    <svg
                      className={`w-3.5 h-3.5 text-[var(--ink-faint)] flex-shrink-0 transition-transform duration-200 ${showTranscript ? "rotate-90" : ""}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                    <span className="text-[15px] leading-relaxed font-serif min-h-[1.75em]">
                      {currentCue ? (
                        <span className="animate-in fade-in duration-200">
                          <span className="text-[var(--terracotta)]">
                            {currentCue.text.slice(0, Math.floor(cueProgress * currentCue.text.length))}
                          </span>
                          <span className="text-[var(--ink-faint)]">
                            {currentCue.text.slice(Math.floor(cueProgress * currentCue.text.length))}
                          </span>
                        </span>
                      ) : (
                        <span className="text-[var(--ink-faint)] italic">
                          准备就绪...
                        </span>
                      )}
                    </span>
                  </button>
                  {/* Repeat current sentence */}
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
                      <svg
                        className="w-3.5 h-3.5"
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

                {/* Full transcript list — collapsible */}
                {showTranscript && (
                  <div
                    ref={transcriptRef}
                    className="mt-3 space-y-1 max-h-[240px] overflow-y-auto pr-2 animate-in fade-in slide-in-from-top-2 duration-200"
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
                          {/* Time */}
                          <button
                            onClick={() => seekToCue(cue)}
                            className={`text-[11px] font-medium tabular-nums mt-0.5 flex-shrink-0 cursor-pointer hover:underline ${
                              isActive
                                ? "text-[var(--terracotta)]"
                                : "text-[var(--ink-faint)]"
                            }`}
                          >
                            {formatTime(cue.start)}
                          </button>
                          {/* Text */}
                          <button
                            onClick={() => seekToCue(cue)}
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
          showList={fsShowList}
          setShowList={setFsShowList}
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
