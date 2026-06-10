import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProgressBar } from "./ProgressBar";

describe("ProgressBar", () => {
  it("renders with correct initial values", () => {
    render(
      <ProgressBar
        currentTime={30}
        duration={120}
        isLoaded={true}
        onSeek={() => {}}
      />
    );

    const input = screen.getByRole("slider") as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input.value).toBe("30");
    expect(input.max).toBe("120");
  });

  it("shows time labels by default", () => {
    render(
      <ProgressBar
        currentTime={65}
        duration={180}
        isLoaded={true}
        onSeek={() => {}}
      />
    );

    expect(screen.getByText("1:05")).toBeInTheDocument();
    expect(screen.getByText("3:00")).toBeInTheDocument();
  });

  it("hides time labels when showTimes is false", () => {
    render(
      <ProgressBar
        currentTime={30}
        duration={120}
        isLoaded={true}
        onSeek={() => {}}
        showTimes={false}
      />
    );

    expect(screen.queryByText("0:30")).not.toBeInTheDocument();
    expect(screen.queryByText("2:00")).not.toBeInTheDocument();
  });

  it("is disabled when not loaded", () => {
    render(
      <ProgressBar
        currentTime={0}
        duration={0}
        isLoaded={false}
        onSeek={() => {}}
      />
    );

    expect(screen.getByRole("slider")).toBeDisabled();
  });

  it("calls onSeek when value changes", () => {
    const handleSeek = jest.fn();
    render(
      <ProgressBar
        currentTime={0}
        duration={100}
        isLoaded={true}
        onSeek={handleSeek}
      />
    );

    const input = screen.getByRole("slider");
    fireEvent.change(input, { target: { value: "50" } });
    expect(handleSeek).toHaveBeenCalledTimes(1);
  });

  it("uses fallback max when duration is 0", () => {
    render(
      <ProgressBar
        currentTime={0}
        duration={0}
        isLoaded={true}
        onSeek={() => {}}
      />
    );

    const input = screen.getByRole("slider") as HTMLInputElement;
    expect(input.max).toBe("100");
  });
});
