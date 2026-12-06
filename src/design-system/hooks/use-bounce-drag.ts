// src/design-system/hooks/use-bounce-drag.ts

import type {
  UseBounceDragOptions,
  UseBounceDragReturn,
} from "@/design-system/hooks/types/use-bounce-drag.type";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

export function useBounceDrag<T extends HTMLElement = HTMLElement>(
  options: UseBounceDragOptions<T> = {},
): UseBounceDragReturn<T> {
  const {
    ref: externalRef,
    directions = {},
    maxOffset = 4,
    damping = 0.04,
    stretch = false,
    onHold,
  } = options;

  const { left = true, right = true, up = true, down = true } = directions;

  // Refs
  const internalRef = useRef<T | null>(null);
  const targetRef = externalRef ?? internalRef;
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  // States
  const [isHolding, setIsHolding] = useState(false);

  // Derived Values
  const isActive = isHolding;

  // Reset CSS Variables Helper
  const resetVars = useCallback(() => {
    const el = targetRef.current;
    if (!el) return;
    el.style.setProperty("--bounce-x", "0px");
    el.style.setProperty("--bounce-y", "0px");
    el.style.setProperty("--bounce-scale-x", "1");
    el.style.setProperty("--bounce-scale-y", "1");
    el.style.transformOrigin = "center";
  }, [targetRef]);

  // Handlers
  const handlePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      pointerStartRef.current = { x: e.clientX, y: e.clientY };
      setIsHolding(true);
      onHold?.(true);
    },
    [onHold],
  );

  const handlePointerUp = useCallback(() => {
    pointerStartRef.current = null;
    setIsHolding(false);
    resetVars();
    onHold?.(false);
  }, [onHold, resetVars]);

  // Effects
  useEffect(() => {
    if (!isHolding) return;

    const handleGlobalPointerMove = (e: globalThis.PointerEvent) => {
      if (!pointerStartRef.current) return;
      const el = targetRef.current;
      if (!el) return;

      const rawDiffX = (e.clientX - pointerStartRef.current.x) * damping;
      const rawDiffY = (e.clientY - pointerStartRef.current.y) * damping;

      const rubberBand = (diff: number) => {
        if (diff === 0) return 0;
        return Math.sign(diff) * Math.pow(Math.abs(diff), 0.82);
      };

      const allowedX =
        (rawDiffX > 0 && right) || (rawDiffX < 0 && left) ? rawDiffX : 0;
      const allowedY =
        (rawDiffY > 0 && down) || (rawDiffY < 0 && up) ? rawDiffY : 0;

      const offsetX = rubberBand(allowedX);
      const offsetY = rubberBand(allowedY);

      const maxStretch = 0.05;
      const stretchDelta =
        stretch && maxOffset > 0
          ? ((Math.abs(offsetX) - Math.abs(offsetY)) / maxOffset) * maxStretch
          : 0;
      const scaleX = 1 + stretchDelta;
      const scaleY = 1 - stretchDelta;

      el.style.setProperty("--bounce-x", `${offsetX.toFixed(2)}px`);
      el.style.setProperty("--bounce-y", `${offsetY.toFixed(2)}px`);
      el.style.setProperty("--bounce-scale-x", scaleX.toFixed(4));
      el.style.setProperty("--bounce-scale-y", scaleY.toFixed(4));
      if (!up && !down) {
        el.style.transformOrigin =
          offsetX > 0 ? "left center" : offsetX < 0 ? "right center" : "center";
      }
    };

    const handleGlobalPointerUp = () => {
      pointerStartRef.current = null;
      setIsHolding(false);
      resetVars();
      onHold?.(false);
    };

    window.addEventListener("pointermove", handleGlobalPointerMove);
    window.addEventListener("pointerup", handleGlobalPointerUp);
    window.addEventListener("pointercancel", handleGlobalPointerUp);

    return () => {
      window.removeEventListener("pointermove", handleGlobalPointerMove);
      window.removeEventListener("pointerup", handleGlobalPointerUp);
      window.removeEventListener("pointercancel", handleGlobalPointerUp);
    };
  }, [
    isHolding,
    left,
    right,
    up,
    down,
    maxOffset,
    damping,
    stretch,
    targetRef,
    resetVars,
    onHold,
  ]);

  return {
    ref: targetRef,
    isHolding,
    isActive,
    handlePointerDown,
    handlePointerUp,
  };
}
