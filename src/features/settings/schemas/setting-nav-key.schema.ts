// src/features/settings/schemas/setting-nav-key.schema.ts

import { z } from "zod";
import { SETTINGS_NAVS_SSOT } from "@/features/settings/constants/settings.navs";
import type { SettingNavKey } from "@/features/settings/types/settings-navs.type";

export const settingsNavKeySchema = z.enum(
  Object.keys(SETTINGS_NAVS_SSOT) as [SettingNavKey, ...SettingNavKey[]],
);
