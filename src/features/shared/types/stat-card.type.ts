// src/features/shared/types/stat-card.type.ts

import type { Icon } from "@phosphor-icons/react";

export type StatCardProps = {
  label: string;
  value: string;
  helper?: string;
  icon?: Icon;
  colorPalette?: string;
};

