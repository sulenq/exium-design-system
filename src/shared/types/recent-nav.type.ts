// src/shared/types/recent-nav.type.ts

import type { ComponentType } from "react";

export type RecentNavItem = {
  pathname: string;
  titleKey?: string;
  title?: string;
  visitedAt: number;
};

export type RecordRecentNavInput = {
  pathname: string;
  titleKey?: string;
  title?: string;
};

export type ResolvedRecentNavItem = {
  pathname: string;
  title: string;
  icon?: ComponentType;
};
