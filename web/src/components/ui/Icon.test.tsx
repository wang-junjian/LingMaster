import React from "react";
import { render, screen } from "@testing-library/react";
import {
  PlayIcon,
  PauseIcon,
  PrevIcon,
  NextIcon,
  LoopIcon,
  RepeatIcon,
  FullscreenIcon,
  CloseIcon,
  CheckIcon,
} from "./Icon";

describe("Icon components", () => {
  it("PlayIcon renders with correct attributes", () => {
    render(<PlayIcon data-testid="play" />);
    const svg = screen.getByTestId("play");
    expect(svg).toBeInTheDocument();
    expect(svg.tagName.toLowerCase()).toBe("svg");
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    expect(svg).toHaveAttribute("fill", "currentColor");
  });

  it("PauseIcon renders two rect elements", () => {
    render(<PauseIcon data-testid="pause" />);
    const svg = screen.getByTestId("pause");
    expect(svg.querySelectorAll("rect")).toHaveLength(2);
  });

  it("stroke icons have correct attributes", () => {
    render(<CloseIcon data-testid="close" />);
    const svg = screen.getByTestId("close");
    expect(svg).toHaveAttribute("fill", "none");
    expect(svg).toHaveAttribute("stroke", "currentColor");
  });

  it("accepts custom className", () => {
    render(<PlayIcon className="custom-class" data-testid="custom" />);
    expect(screen.getByTestId("custom")).toHaveClass("custom-class");
  });

  it("accepts custom size", () => {
    render(<CheckIcon size={48} data-testid="check" />);
    expect(screen.getByTestId("check")).toHaveAttribute("viewBox", "0 0 48 48");
  });

  it("has aria-hidden for accessibility", () => {
    render(<LoopIcon data-testid="loop" />);
    expect(screen.getByTestId("loop")).toHaveAttribute("aria-hidden", "true");
  });

  it("all icons render without crashing", () => {
    const icons = [
      { Component: PlayIcon, name: "Play" },
      { Component: PauseIcon, name: "Pause" },
      { Component: PrevIcon, name: "Prev" },
      { Component: NextIcon, name: "Next" },
      { Component: LoopIcon, name: "Loop" },
      { Component: RepeatIcon, name: "Repeat" },
      { Component: FullscreenIcon, name: "Fullscreen" },
      { Component: CloseIcon, name: "Close" },
      { Component: CheckIcon, name: "Check" },
    ];

    icons.forEach(({ Component, name }) => {
      const { container } = render(<Component />);
      expect(container.querySelector("svg")).toBeInTheDocument();
    });
  });
});
