// src/shared/types/app-navs.type.ts

import type {
  INTERNAL_APP_NAVS_SSOT,
  APP_NAVS_SSOT,
} from "@/shared/constants/app.navs";

export type AppNavKey = keyof typeof APP_NAVS_SSOT;

export type AdminAppNavKey = keyof typeof INTERNAL_APP_NAVS_SSOT;
