// src/features/settings/types/settings.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { SettingNavKey } from "@/features/settings/types/settings-navs.type";
import type { ReactNode } from "react";

export type SettingsSearchTriggerProps = {
  children: ReactNode;
  modalKey: string;
  queryKey: string;
};

export type SettingsNavSearchData = {
  navKey: SettingNavKey;
};

export type AppearanceSettingsPageProps = StackProps;

export type ProfileSettingsPageProps = StackProps;
