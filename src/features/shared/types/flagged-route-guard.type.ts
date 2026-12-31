// src/features/shared/types/flagged-route-guard.type.ts

import type { NavItem } from "@/shared/types/nav.type";
import type { ReactNode } from "react";

export type FlaggedRouteGuardProps = {
  navs: Record<string, NavItem>;
  homePath: string;
  children: ReactNode;
};

