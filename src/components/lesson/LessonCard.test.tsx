import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { UI } from "@/lib/uiStrings";
import { LessonCard } from "./LessonCard";

describe("LessonCard", () => {
  const mockLesson = {
    id: 1,
    unit_id: 1,
    name: "Unit 1 Reading and Thinking",
    audio_path: "/audio/test.mp3",
    type: "text",
  };

  const mockWordLesson = {
    id: 2,
    unit_id: 1,
    name: "Unit 1 Words",
    audio_path: "/audio/words.mp3",
    type: "word",
  };

  it("renders lesson name and index", () => {
    render(<LessonCard lesson={mockLesson} index={0} active={false} onClick={() => {}} />);
    expect(screen.getByText("Unit 1 Reading and Thinking")).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
  });

  it("shows '课文' badge for text type", () => {
    render(<LessonCard lesson={mockLesson} index={0} active={false} onClick={() => {}} />);
    expect(screen.getByText(UI.lesson.textBadge)).toBeInTheDocument();
  });

  it("shows '单词' badge for word type", () => {
    render(<LessonCard lesson={mockWordLesson} index={0} active={false} onClick={() => {}} />);
    expect(screen.getByText(UI.lesson.wordBadge)).toBeInTheDocument();
  });

  it("shows play icon when active", () => {
    render(<LessonCard lesson={mockLesson} index={0} active={true} onClick={() => {}} />);
    expect(screen.getByText(UI.lesson.playIcon)).toBeInTheDocument();
    expect(screen.queryByText("1")).not.toBeInTheDocument();
  });

  it("calls onClick when clicked", () => {
    const handleClick = jest.fn();
    render(<LessonCard lesson={mockLesson} index={0} active={false} onClick={handleClick} />);

    fireEvent.click(screen.getByRole("button"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("has active styling when active", () => {
    const { container } = render(
      <LessonCard lesson={mockLesson} index={0} active={true} onClick={() => {}} />
    );
    expect(container.querySelector("button")).toHaveClass("ring-1");
  });

  it("has inactive styling when not active", () => {
    const { container } = render(
      <LessonCard lesson={mockLesson} index={0} active={false} onClick={() => {}} />
    );
    expect(container.querySelector("button")).toHaveClass("hover:-translate-y-0.5");
  });
});
