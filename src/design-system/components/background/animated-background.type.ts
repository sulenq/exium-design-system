// src/design-system/components/background/animated-background.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";

export type AnimatedBlobBackgroundProps = Omit<
  StackProps,
  "animationDuration"
> & {
  animationDuration?: number;
};

export type AnimatedGlassPillarsBackgroundProps = StackProps & {
  /** Normalized cursor X position in `[0, 1]`. When omitted, tracks its own mousemove events. */
  cursorX?: number;
  pillarCount?: number;
};

