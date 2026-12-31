// src/features/shared/types/detail-section-card.type.ts

import type { Icon } from "@phosphor-icons/react";

export type DetailSectionField = {
  label: string;
  value: string;
  mono?: boolean;
  copyable?: boolean;
};

export type DetailSectionCardProps = {
  title: string;
  icon: Icon;
  fields: readonly DetailSectionField[];
  bg?: string;
};

