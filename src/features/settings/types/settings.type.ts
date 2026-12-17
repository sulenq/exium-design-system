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

export type LanguageSettingsPageProps = StackProps;

export type PermissionSettingsPageProps = StackProps;

export type SettingsPermissionState = "granted" | "denied" | "prompt";

export type AppearanceDisplaySkeletonProps = StackProps & {
  colorMode: "light" | "dark";
};

export type SettingsProfileFormValues = {
  name: string;
  email: string;
};

export type SettingsAuthLogItem = {
  id: string;
  action: "Sign in" | "Sign out";
  createdAt: string;
  ip: string;
  userAgent: string;
};

export type SettingsActivityLogItem = {
  id: string;
  action: string;
  createdAt: string;
  description: string;
};
