// src/design-system/components/feedback/segmented-progress/segmented-progress.tsx

import type {
  SegmentedProgressContextValue,
  SegmentedProgressProps,
  SegmentedProgressRangeProps,
  SegmentedProgressRootProps,
  SegmentedProgressSize,
  SegmentedProgressTrackProps,
} from "@/design-system/components/feedback/segmented-progress/segmented-progress.type";
import { Box } from "@/design-system/components/layout/box/box";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import {
  useThemeRadii,
  useThemeStore,
} from "@/design-system/stores/theme-store";
import { createContext, useContext, useMemo } from "react";

const SIZE_HEIGHT_MAP: Record<SegmentedProgressSize, number | string> = {
  xs: 2,
  sm: 3,
  md: 4,
  lg: 5,
  xl: 6,
};

const SegmentedProgressContext =
  createContext<SegmentedProgressContextValue | null>(null);

const useSegmentedProgressContext = () => {
  const context = useContext(SegmentedProgressContext);
  if (!context) {
    throw new Error(
      "SegmentedProgress parts must be used within SegmentedProgress.Root",
    );
  }
  return context;
};

export const SegmentedProgressRoot = (props: SegmentedProgressRootProps) => {
  // Props
  const {
    value,
    max = 100,
    colorPalette,
    size = "md",
    gap,
    rounded,
    h,
    height,
    w = "full",
    children,
    ...restProps
  } = props;

  // Stores
  const themeColorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeRadii();

  // Derived Values
  const resolvedColorPalette = colorPalette ?? themeColorPalette;
  const safeMax = Number.isFinite(max) && max > 0 ? Math.floor(max) : 0;
  const clampedValue = Number.isFinite(value)
    ? Math.min(Math.max(value, 0), safeMax)
    : 0;
  const activeCount = Math.round(clampedValue);
  const emptyCount = Math.max(0, safeMax - activeCount);
  const barHeight = h ?? height ?? SIZE_HEIGHT_MAP[size];
  const barGap = gap ?? (safeMax > 60 ? "1px" : safeMax > 24 ? "2px" : 1);
  const barRounded = rounded ?? radii.component;

  const contextValue = useMemo(
    () => ({
      activeCount,
      emptyCount,
      safeMax,
      colorPalette: resolvedColorPalette,
      barHeight,
      barRounded,
    }),
    [
      activeCount,
      emptyCount,
      safeMax,
      resolvedColorPalette,
      barHeight,
      barRounded,
    ],
  );

  return (
    <SegmentedProgressContext.Provider value={contextValue}>
      <HStack
        role={"progressbar"}
        aria-valuenow={activeCount}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        gap={barGap}
        w={w}
        {...restProps}
      >
        {children}
      </HStack>
    </SegmentedProgressContext.Provider>
  );
};

export const SegmentedProgressRange = (props: SegmentedProgressRangeProps) => {
  // Props
  const { bg, ...restProps } = props;

  // Contexts
  const { activeCount, colorPalette, barHeight, barRounded } =
    useSegmentedProgressContext();

  // Derived Values
  const segments = Array.from({ length: activeCount }, (_, index) => index);

  return (
    <>
      {segments.map((index) => (
        <Box
          key={`range-${index}`}
          order={0}
          flex={1}
          minW={0}
          h={barHeight}
          bg={bg ?? `${colorPalette}.solid`}
          rounded={barRounded}
          transition={"background-color 0.2s ease"}
          {...restProps}
        />
      ))}
    </>
  );
};

export const SegmentedProgressTrack = (props: SegmentedProgressTrackProps) => {
  // Props
  const { bg, ...restProps } = props;

  // Contexts
  const { emptyCount, barHeight, barRounded } = useSegmentedProgressContext();

  // Derived Values
  const segments = Array.from({ length: emptyCount }, (_, index) => index);

  return (
    <>
      {segments.map((index) => (
        <Box
          key={`track-${index}`}
          order={1}
          flex={1}
          minW={0}
          h={barHeight}
          bg={bg ?? "bg.muted"}
          rounded={barRounded}
          transition={"background-color 0.2s ease"}
          {...restProps}
        />
      ))}
    </>
  );
};

const SegmentedProgressBase = (props: SegmentedProgressProps) => {
  // Props
  const { activeColor, trackColor, children, ...restProps } = props;

  return (
    <SegmentedProgressRoot {...restProps}>
      {children ?? (
        <>
          <SegmentedProgressRange
            {...(activeColor !== undefined ? { bg: activeColor } : {})}
          />

          <SegmentedProgressTrack
            {...(trackColor !== undefined ? { bg: trackColor } : {})}
          />
        </>
      )}
    </SegmentedProgressRoot>
  );
};

export const SegmentedProgress = Object.assign(SegmentedProgressBase, {
  Root: SegmentedProgressRoot,
  Range: SegmentedProgressRange,
  Track: SegmentedProgressTrack,
});
