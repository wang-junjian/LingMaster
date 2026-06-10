import { useEffect } from "react";

interface UseScrollToCueOptions {
  containerRef: React.RefObject<HTMLElement | null>;
  currentCueIndex: number;
  enabled?: boolean;
  delay?: number;
}

export function useScrollToCue({
  containerRef,
  currentCueIndex,
  enabled = true,
  delay = 0,
}: UseScrollToCueOptions) {
  useEffect(() => {
    if (!enabled || currentCueIndex < 0 || !containerRef.current) return;

    const scroll = () => {
      const container = containerRef.current;
      if (!container) return;
      const el = container.querySelector(
        `[data-cue-index="${currentCueIndex}"]`
      ) as HTMLElement | null;
      if (!el) return;

      const top =
        el.offsetTop -
        container.offsetTop -
        container.clientHeight / 2 +
        el.clientHeight / 2;
      container.scrollTo({ top, behavior: "smooth" });
    };

    if (delay > 0) {
      const timer = setTimeout(scroll, delay);
      return () => clearTimeout(timer);
    } else {
      scroll();
    }
  }, [containerRef, currentCueIndex, enabled, delay]);
}
