// src/design-system/components/feedback/progress/progress.tsx

import { Progress as ChakraProgress } from "@chakra-ui/react";
import { ProgressCircle as ChakraProgressCircle } from "@chakra-ui/react";
import type {
  ProgressRootProps,
  ProgressTrackProps,
  ProgressRangeProps,
  ProgressValueTextProps,
  ProgressCircleRootProps,
  ProgressCircleCircleProps,
  ProgressCircleTrackProps,
  ProgressCircleRangeProps,
  ProgressCircleValueTextProps,
  ProgressCircleLabelProps,
} from "@/design-system/components/feedback/progress/progress.type";
import {
  useThemeRadii,
  useThemeStore,
} from "@/design-system/stores/theme-store";

export const ProgressRoot = (props: ProgressRootProps) => {
  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  return (
    <ChakraProgress.Root size={"xs"} colorPalette={colorPalette} {...props} />
  );
};

export const ProgressTrack = (props: ProgressTrackProps) => {
  // Stores
  const radii = useThemeRadii();

  return (
    <ChakraProgress.Track
      shadow={"none"}
      rounded={radii.component}
      {...props}
    />
  );
};

export const ProgressRange = (props: ProgressRangeProps) => {
  return <ChakraProgress.Range {...props} />;
};

export const ProgressValueText = (props: ProgressValueTextProps) => {
  return <ChakraProgress.ValueText {...props} />;
};

export const Progress = {
  Root: ProgressRoot,
  Track: ProgressTrack,
  Range: ProgressRange,
  ValueText: ProgressValueText,
};

// -------------------------------------------------------------------------------------

export const ProgressCircleRoot = (props: ProgressCircleRootProps) => {
  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  return <ChakraProgressCircle.Root colorPalette={colorPalette} {...props} />;
};

export const ProgressCircleCircle = (props: ProgressCircleCircleProps) => {
  return <ChakraProgressCircle.Circle {...props} />;
};

export const ProgressCircleTrack = (props: ProgressCircleTrackProps) => {
  return <ChakraProgressCircle.Track {...props} />;
};

export const ProgressCircleRange = (props: ProgressCircleRangeProps) => {
  return <ChakraProgressCircle.Range {...props} />;
};

export const ProgressCircleLabel = (props: ProgressCircleLabelProps) => {
  return <ChakraProgressCircle.Label {...props} />;
};

export const ProgressCircleValueText = (
  props: ProgressCircleValueTextProps,
) => {
  return <ChakraProgressCircle.ValueText {...props} />;
};

export const ProgressCircle = {
  Root: ProgressCircleRoot,
  Circle: ProgressCircleCircle,
  Track: ProgressCircleTrack,
  Range: ProgressCircleRange,
  Label: ProgressCircleLabel,
  ValueText: ProgressCircleValueText,
};
