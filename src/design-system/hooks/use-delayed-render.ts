// src/design-system/hooks/use-delayed-render.ts

import { useEffect, useState } from "react";

/**
 * Delays rendering heavy subtree content until after an enter animation completes.
 * Resets immediately when `active` turns false without calling setState in useEffect.
 */
export function useDelayedRender(active: boolean, delayMs: number): boolean {
  // States
  const [ready, setReady] = useState(false);
  const [prevActive, setPrevActive] = useState(active);

  if (active !== prevActive) {
    setPrevActive(active);
    if (!active) {
      setReady(false);
    }
  }

  // Effects
  useEffect(() => {
    if (!active) return;
    const timerId = window.setTimeout(() => {
      setReady(true);
    }, delayMs);
    return () => {
      window.clearTimeout(timerId);
    };
  }, [active, delayMs]);

  return active && ready;
}

