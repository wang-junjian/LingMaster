import React from "react";

interface IconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  size?: number;
}

const defaultProps: Pick<IconProps, "className" | "size"> = { className: "w-4 h-4", size: 24 };

function createIcon(
  name: string,
  children: React.ReactNode,
  defaults: Pick<IconProps, "className" | "size"> = {}
) {
  const merged = { ...defaultProps, ...defaults };
  const Icon = ({ className = merged.className, size = merged.size, ...rest }: IconProps) => (
    <svg
      className={className}
      fill="currentColor"
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
  Icon.displayName = name;
  return Icon;
}

function createStrokeIcon(
  name: string,
  children: React.ReactNode,
  defaults: Pick<IconProps, "className" | "size"> = {}
) {
  const merged = { ...defaultProps, ...defaults };
  const Icon = ({ className = merged.className, size = merged.size, ...rest }: IconProps) => (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
  Icon.displayName = name;
  return Icon;
}

export const PlayIcon = createIcon(
  "PlayIcon",
  <path d="M8 5v14l11-7z" />,
  { className: "w-5 h-5 ml-0.5" }
);

export const PauseIcon = createIcon(
  "PauseIcon",
  <>
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </>,
  { className: "w-5 h-5" }
);

export const PrevIcon = createIcon("PrevIcon", <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />);

export const NextIcon = createIcon(
  "NextIcon",
  <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
);

export const LoopIcon = createIcon(
  "LoopIcon",
  <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z" />
);

export const RepeatIcon = createStrokeIcon(
  "RepeatIcon",
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
  />,
  { className: "w-3.5 h-3.5" }
);

export const FullscreenIcon = createStrokeIcon(
  "FullscreenIcon",
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
  />,
  { className: "w-3.5 h-3.5" }
);

export const CloseIcon = createStrokeIcon(
  "CloseIcon",
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    d="M6 18L18 6M6 6l12 12"
  />,
  { className: "w-5 h-5" }
);

export const SmallCloseIcon = createStrokeIcon(
  "SmallCloseIcon",
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    d="M6 18L18 6M6 6l12 12"
  />,
  { className: "w-4 h-4" }
);

export const ChevronDownIcon = createStrokeIcon(
  "ChevronDownIcon",
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    d="M19 9l-7 7-7-7"
  />,
  { className: "w-4 h-4" }
);

export const ChevronRightIcon = createStrokeIcon(
  "ChevronRightIcon",
  <path
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={2}
    d="M9 5l7 7-7 7"
  />,
  { className: "w-3.5 h-3.5" }
);

export const CheckIcon = createIcon(
  "CheckIcon",
  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />,
  { className: "w-3 h-3" }
);

export const MusicNoteIcon = createIcon(
  "MusicNoteIcon",
  <text x="12" y="20" textAnchor="middle" fontSize="24" fontFamily="serif">
    ♪
  </text>,
  { className: "font-display text-3xl text-white/90" }
);
