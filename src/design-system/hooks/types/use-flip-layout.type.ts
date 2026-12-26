// src/design-system/hooks/types/use-flip-layout.type.ts

import type { RefObject } from "react";

export type FlipLayoutTrigger = "cols-change" | "always";

export type FlipItemPosition = {
  x: number;
  y: number;
};

export type UseFlipLayoutOptions = {
  /** CSS selector matching animated child elements inside the container. Defaults to `"[data-flip-id]"`. */
  selector?: string;
  /** Dataset key holding the stable item ID. Defaults to `"flipId"` (`data-flip-id`). */
  idAttribute?: string;
  /** Animation duration in milliseconds. Defaults to `240`. */
  duration?: number;
  /** CSS easing string passed to the Web Animations API. Defaults to `"cubic-bezier(0.2, 0, 0, 1)"`. */
  easing?: string;
  /** `"cols-change"` animates only when column count changes; `"always"` animates any position shift. */
  trigger?: FlipLayoutTrigger;
  /** Enables or disables layout animations. Defaults to `true`. */
  enabled?: boolean;
  /** Optional dependency key (e.g. list order signature) to refresh cached layout measurements. */
  layoutKey?: string | number;
};

export type UseFlipLayoutReturn<T extends HTMLElement = HTMLDivElement> = {
  ref: RefObject<T | null>;
};

