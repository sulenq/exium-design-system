// src/design-system/components/feedback/segmented-progress/segmented-progress.type.ts

import type { BoxProps } from "@/design-system/components/layout/box/box.type";
import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";

export type SegmentedProgressSize = "xs" | "sm" | "md" | "lg" | "xl";

export type SegmentedProgressContextValue = {
  activeCount: number;
  emptyCount: number;
  safeMax: number;
  colorPalette: string;
  barHeight: BoxProps["h"];
  barRounded: BoxProps["rounded"];
};

export type SegmentedProgressRootProps = Omit<
  StackProps,
  "value" | "max" | "size" | "gap" | "rounded"
> & {
  value: number;
  max?: number;
  colorPalette?: string;
  size?: SegmentedProgressSize;
  gap?: StackProps["gap"];
  rounded?: BoxProps["rounded"];
};

export type SegmentedProgressRangeProps = BoxProps;

export type SegmentedProgressTrackProps = BoxProps;

export type SegmentedProgressProps = SegmentedProgressRootProps & {
  activeColor?: BoxProps["bg"];
  trackColor?: BoxProps["bg"];
};
