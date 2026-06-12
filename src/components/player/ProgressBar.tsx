import React from "react";
import { formatTime } from "@/lib/utils";
import { PROGRESS_FALLBACK_MAX } from "@/lib/constants";
import { UI } from "@/lib/uiStrings";

interface ProgressBarProps {
  currentTime: number;
  duration: number;
  isLoaded: boolean;
  onSeek: (e: React.ChangeEvent<HTMLInputElement>) => void;
  showTimes?: boolean;
}

export const ProgressBar = React.memo(function ProgressBar({
  currentTime,
  duration,
  isLoaded,
  onSeek,
  showTimes = true,
}: ProgressBarProps) {
  return (
    <div>
      <input
        type="range"
        min={0}
        max={duration || PROGRESS_FALLBACK_MAX}
        value={currentTime}
        onChange={onSeek}
        className="progress-track"
        disabled={!isLoaded}
        aria-label={UI.player.progressLabel}
        aria-valuemin={0}
        aria-valuemax={duration || PROGRESS_FALLBACK_MAX}
        aria-valuenow={currentTime}
        aria-valuetext={`${formatTime(currentTime)} / ${formatTime(duration)}`}
      />
      {showTimes && (
        <div className="flex justify-between mt-1.5">
          <span className="text-xs text-[var(--ink-faint)] font-medium tabular-nums">
            {formatTime(currentTime)}
          </span>
          <span className="text-xs text-[var(--ink-faint)] font-medium tabular-nums">
            {formatTime(duration)}
          </span>
        </div>
      )}
    </div>
  );
});
