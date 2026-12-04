// src/design-system/components/media/image-viewer/image-viewer.type.ts

import type { ReactNode } from "react";

export type ImageViewerProps = {
  modalKey: string;
  src?: string;
  alt?: string;
  title?: string;
  opened?: boolean;
  open?: () => void;
  close?: () => void;
  children?: ReactNode;
};

