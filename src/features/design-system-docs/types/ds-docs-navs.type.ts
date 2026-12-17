// src/features/design-system-docs/types/ds-docs-navs.type.ts

import type { DS_NAVS_SSOT } from "@/features/design-system-docs/constants/ds.navs";

export type DsNavKey = keyof typeof DS_NAVS_SSOT;

export type DsDocsSearchParams = {
  component?: string;
};

export type DsDocsSidebarProps = {
  activeNavKey: DsNavKey;
  onSelectNav: (key: DsNavKey) => void;
  isMobileDrawer?: boolean;
};
