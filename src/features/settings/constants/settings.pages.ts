// src/features/settings/constants/settings.pages.ts

import { AppearanceSettingsPage } from "@/features/settings/pages/appearance/appearance.settings-page";
import { LanguageSettingsPage } from "@/features/settings/pages/language/language.settings-page";
import { PermissionSettingsPage } from "@/features/settings/pages/permission/permission.settings-page";
import { ProfileSettingsPage } from "@/features/settings/pages/profile/profile.settings-page";
import type { SettingNavKey } from "@/features/settings/types/settings-navs.type";
import type { ComponentType } from "react";

export const SETTINGS_PAGES_SSOT: Partial<
  Record<SettingNavKey, ComponentType>
> = {
  profile: ProfileSettingsPage,
  privacy: PermissionSettingsPage,
  appearance: AppearanceSettingsPage,
  language: LanguageSettingsPage,
};
