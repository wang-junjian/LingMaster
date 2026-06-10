import { renderHook } from "@testing-library/react";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts";

describe("useKeyboardShortcuts", () => {
  it("calls handler on matching key press", () => {
    const handler = jest.fn();
    renderHook(() =>
      useKeyboardShortcuts({
        Space: handler,
      })
    );

    const event = new KeyboardEvent("keydown", { code: "Space" });
    window.dispatchEvent(event);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("prevents default for matched keys", () => {
    const handler = jest.fn();
    renderHook(() =>
      useKeyboardShortcuts({
        Space: handler,
      })
    );

    const event = new KeyboardEvent("keydown", { code: "Space", cancelable: true });
    const preventDefaultSpy = jest.spyOn(event, "preventDefault");
    window.dispatchEvent(event);
    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it("ignores unmatched keys", () => {
    const handler = jest.fn();
    renderHook(() =>
      useKeyboardShortcuts({
        Space: handler,
      })
    );

    const event = new KeyboardEvent("keydown", { code: "KeyA" });
    window.dispatchEvent(event);
    expect(handler).not.toHaveBeenCalled();
  });

  it("ignores input element events", () => {
    const handler = jest.fn();
    renderHook(() =>
      useKeyboardShortcuts({
        Space: handler,
      })
    );

    const input = document.createElement("input");
    document.body.appendChild(input);
    input.focus();

    const event = new KeyboardEvent("keydown", { code: "Space" });
    input.dispatchEvent(event);
    expect(handler).not.toHaveBeenCalled();

    document.body.removeChild(input);
  });

  it("ignores textarea element events", () => {
    const handler = jest.fn();
    renderHook(() =>
      useKeyboardShortcuts({
        Space: handler,
      })
    );

    const textarea = document.createElement("textarea");
    document.body.appendChild(textarea);
    textarea.focus();

    const event = new KeyboardEvent("keydown", { code: "Space" });
    textarea.dispatchEvent(event);
    expect(handler).not.toHaveBeenCalled();

    document.body.removeChild(textarea);
  });

  it("removes listener on unmount", () => {
    const handler = jest.fn();
    const { unmount } = renderHook(() =>
      useKeyboardShortcuts({
        Space: handler,
      })
    );

    unmount();

    const event = new KeyboardEvent("keydown", { code: "Space" });
    window.dispatchEvent(event);
    expect(handler).not.toHaveBeenCalled();
  });
});
