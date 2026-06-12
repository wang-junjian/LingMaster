import {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
} from "react";
import type { Cue, PlayMode } from "@/lib/types";
import {
  DEFAULT_PLAYBACK_RATE,
  PLAYBACK_SPEEDS,
  SAVE_POSITION_INTERVAL_MS,
  makeStorageKey,
} from "@/lib/constants";
import { loadVtt } from "@/lib/desktop";
import { parseVTT } from "@/lib/utils";

const SPEEDS: number[] = [...PLAYBACK_SPEEDS];

interface UseAudioPlayerOptions {
  lessonId: number;
  audioPath: string;
  onNext: () => void;
}

export function useAudioPlayer({
  lessonId,
  audioPath,
  onNext,
}: UseAudioPlayerOptions) {
  const [playMode, setPlayMode] = useState<PlayMode>("sequence");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [cues, setCues] = useState<Cue[]>([]);
  const [isRepeating, setIsRepeating] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(DEFAULT_PLAYBACK_RATE);

  const audioRef = useRef<HTMLAudioElement>(null);
  const activeCueRef = useRef<number>(-1);
  const lastSaveRef = useRef(0);

  // Refs for latest state access in event handlers
  const isRepeatingRef = useRef(isRepeating);
  isRepeatingRef.current = isRepeating;
  const cuesRef = useRef(cues);
  cuesRef.current = cues;
  const currentCueIndexRef = useRef(-1);
  const playModeRef = useRef(playMode);
  playModeRef.current = playMode;

  // Load VTT
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const text = await loadVtt(audioPath);
        if (!cancelled) setCues(text ? parseVTT(text) : []);
      } catch {
        if (!cancelled) setCues([]);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [audioPath]);

  // Reset sentence repeat when lesson changes
  useEffect(() => {
    setIsRepeating(false);
  }, [lessonId]);

  // Sync playbackRate to audio element
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Compute current cue index
  const currentCueIndex = useMemo(() => {
    if (cues.length === 0) {
      activeCueRef.current = -1;
      currentCueIndexRef.current = -1;
      return -1;
    }
    const found = cues.findIndex(
      (c) => currentTime >= c.start && currentTime < c.end
    );
    if (found >= 0) {
      activeCueRef.current = found;
      currentCueIndexRef.current = found;
      return found;
    }
    if (currentTime < cues[0].start) {
      activeCueRef.current = -1;
      currentCueIndexRef.current = -1;
      return -1;
    }
    return activeCueRef.current;
  }, [currentTime, cues]);

  const currentCue =
    currentCueIndex >= 0 && cues[currentCueIndex]
      ? cues[currentCueIndex]
      : null;

  const cueProgress = useMemo(() => {
    if (!currentCue) return 0;
    if (currentTime <= currentCue.start) return 0;
    if (currentTime >= currentCue.end) return 1;
    return (
      (currentTime - currentCue.start) /
      (currentCue.end - currentCue.start)
    );
  }, [currentTime, currentCue]);

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.error("Playback failed:", err);
          setIsPlaying(false);
        });
    }
  }, [isPlaying]);

  const cycleSpeed = useCallback(() => {
    setPlaybackRate((prev) => {
      const idx = SPEEDS.indexOf(prev);
      return SPEEDS[(idx + 1) % SPEEDS.length];
    });
  }, []);

  const savePosition = useCallback(() => {
    if (audioRef.current) {
      localStorage.setItem(
        makeStorageKey("pos", String(lessonId)),
        String(audioRef.current.currentTime)
      );
    }
  }, [lessonId]);

  const handleTimeUpdate = useCallback(() => {
    if (audioRef.current) {
      const t = audioRef.current.currentTime;
      setCurrentTime(t);
      // Throttled save (every 3 seconds)
      const now = Date.now();
      if (now - lastSaveRef.current > SAVE_POSITION_INTERVAL_MS) {
        lastSaveRef.current = now;
        savePosition();
      }
      // Sentence repeat
      if (
        isRepeatingRef.current &&
        currentCueIndexRef.current >= 0 &&
        cuesRef.current[currentCueIndexRef.current]
      ) {
        const cue = cuesRef.current[currentCueIndexRef.current];
        if (t >= cue.end) {
          audioRef.current.currentTime = cue.start;
        }
      }
    }
  }, [savePosition]);

  const handleLoadedMetadata = useCallback(() => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
      setIsLoaded(true);
      audioRef.current.playbackRate = playbackRate;
      // Restore last position
      try {
        const saved = localStorage.getItem(makeStorageKey("pos", String(lessonId)));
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
  }, [lessonId, playbackRate]);

  const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const seekToCue = useCallback((cue: Cue) => {
    if (audioRef.current) {
      audioRef.current.currentTime = cue.start;
      setCurrentTime(cue.start);
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => {
          console.error("Playback failed:", err);
          setIsPlaying(false);
        });
    }
  }, []);

  const handleEnded = useCallback(() => {
    if (playModeRef.current === "loop") {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current
          .play()
          .then(() => setIsPlaying(true))
          .catch((err) => {
            console.error("Loop playback failed:", err);
            setIsPlaying(false);
          });
      }
    } else {
      onNext();
    }
  }, [onNext]);

  const onPlay = useCallback(() => setIsPlaying(true), []);
  const onPause = useCallback(() => {
    setIsPlaying(false);
    savePosition();
  }, [savePosition]);

  return {
    // Refs
    audioRef,
    // State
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
    // Actions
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
  };
}
