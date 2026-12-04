// src/design-system/components/media/video-player/video-player.type.ts

import type { BoxProps } from "@/design-system/components/layout/box/box.type";

export type VideoPlayerProps = Omit<BoxProps, "children"> & {
  src: string;
  poster?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  playsInline?: boolean;
};

