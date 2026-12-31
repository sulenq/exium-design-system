// src/design-system/hooks/use-flip-layout.ts

import type {
  FlipItemPosition,
  UseFlipLayoutOptions,
  UseFlipLayoutReturn,
} from "@/design-system/hooks/types/use-flip-layout.type";
import { useThemeAnimationsEnabled } from "@/design-system/stores/theme-store";
import { useLayoutEffect, useRef } from "react";

const DEFAULT_SELECTOR = "[data-flip-id]";
const DEFAULT_ID_ATTRIBUTE = "flipId";
const DEFAULT_DURATION_MS = 240;
const DEFAULT_EASING = "cubic-bezier(0.2, 0, 0, 1)";
const ROW_ALIGNMENT_TOLERANCE_PX = 2;
const MIN_SHIFT_PX = 1;

export function useFlipLayout<T extends HTMLElement = HTMLDivElement>(
  options: UseFlipLayoutOptions = {},
): UseFlipLayoutReturn<T> {
  // Options
  const {
    selector = DEFAULT_SELECTOR,
    idAttribute = DEFAULT_ID_ATTRIBUTE,
    duration = DEFAULT_DURATION_MS,
    easing = DEFAULT_EASING,
    trigger = "cols-change",
    enabled = true,
    layoutKey,
  } = options;

  // Stores
  const animationsEnabled = useThemeAnimationsEnabled();

  // Refs
  const ref = useRef<T | null>(null);
  const prevStateRef = useRef<{
    positions: Map<string, FlipItemPosition>;
    cols: number;
    count: number;
  } | null>(null);

  // Effects — run FLIP glide via Web Animations API before paint on layout/resize shifts
  useLayoutEffect(() => {
    const containerEl = ref.current;
    if (!containerEl || !enabled) {
      prevStateRef.current = null;
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (!animationsEnabled || prefersReducedMotion) return;

    const measure = () => {
      const items = Array.from(
        containerEl.querySelectorAll<HTMLElement>(selector),
      );
      const positions = new Map<string, FlipItemPosition>();
      const firstTop = items[0]?.offsetTop ?? 0;
      let cols = 0;

      for (const item of items) {
        const id = item.dataset[idAttribute];
        if (!id) continue;
        // Read offsetLeft/offsetTop so active transform animations never skew measurements.
        positions.set(id, { x: item.offsetLeft, y: item.offsetTop });
        if (Math.abs(item.offsetTop - firstTop) < ROW_ALIGNMENT_TOLERANCE_PX) {
          cols += 1;
        }
      }

      return { items, positions, cols, count: items.length };
    };

    const runFlip = (
      prev: {
        positions: Map<string, FlipItemPosition>;
        cols: number;
        count: number;
      },
      next: ReturnType<typeof measure>,
    ) => {
      const shouldAnimate =
        trigger === "always"
          ? prev.count > 0 && next.count > 0
          : prev.cols > 0 && next.cols > 0 && prev.cols !== next.cols;

      if (!shouldAnimate) return;

      for (const item of next.items) {
        const id = item.dataset[idAttribute];
        if (!id) continue;
        const oldPos = prev.positions.get(id);
        const newPos = next.positions.get(id);
        if (!oldPos || !newPos) continue;

        const dx = oldPos.x - newPos.x;
        const dy = oldPos.y - newPos.y;
        if (Math.abs(dx) < MIN_SHIFT_PX && Math.abs(dy) < MIN_SHIFT_PX) {
          continue;
        }

        for (const anim of item.getAnimations()) {
          anim.cancel();
        }

        item.animate(
          [
            { transform: `translate3d(${dx}px, ${dy}px, 0)` },
            { transform: "translate3d(0px, 0px, 0)" },
          ],
          { duration, easing },
        );
      }
    };

    const current = measure();
    if (prevStateRef.current) {
      runFlip(prevStateRef.current, current);
    }
    prevStateRef.current = {
      positions: current.positions,
      cols: current.cols,
      count: current.count,
    };

    const observer = new ResizeObserver(() => {
      const next = measure();
      if (prevStateRef.current) {
        runFlip(prevStateRef.current, next);
      }
      prevStateRef.current = {
        positions: next.positions,
        cols: next.cols,
        count: next.count,
      };
    });

    observer.observe(containerEl);
    return () => {
      observer.disconnect();
    };
  }, [
    selector,
    idAttribute,
    duration,
    easing,
    trigger,
    enabled,
    layoutKey,
    animationsEnabled,
  ]);

  return { ref };
}
