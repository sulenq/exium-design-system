// src/design-system/components/media/video-viewer/video-viewer.type.ts

import type { VideoPlayerProps } from "@/design-system/components/media/video-player/video-player.type";
import type { ReactNode } from "react";

export type VideoViewerProps = Omit<VideoPlayerProps, "src"> & {
  modalKey: string;
  src?: string;
  title?: string;
  opened?: boolean;
  open?: () => void;
  close?: () => void;
  children?: ReactNode;
};

