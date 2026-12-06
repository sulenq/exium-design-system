// src/design-system/components/media/video-player/video-player.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";

export type VideoPlayerProps = Omit<StackProps, "children"> & {
  src: string;
  poster?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  playsInline?: boolean;
};
