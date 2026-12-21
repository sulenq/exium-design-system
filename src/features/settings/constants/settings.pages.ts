// src/features/settings/constants/settings.pages.ts

import { AboutSettingsPage } from "@/features/settings/pages/about/about.settings-page";
import { AdvancedSettingsPage } from "@/features/settings/pages/advanced/advanced.settings-page";
import { AppearanceSettingsPage } from "@/features/settings/pages/appearance/appearance.settings-page";
import { DatetimeSettingsPage } from "@/features/settings/pages/datetime/datetime.settings-page";
import { ApiWebhookSettingsPage } from "@/features/settings/pages/integration/api-webhook.settings-page";
import { ConnectedDeviceSettingsPage } from "@/features/settings/pages/integration/connected-device.settings-page";
import { ConnectedHardwareSettingsPage } from "@/features/settings/pages/integration/connected-hardware.settings-page";
import { LanguageSettingsPage } from "@/features/settings/pages/language/language.settings-page";
import { NotificationSettingsPage } from "@/features/settings/pages/notification/notification.settings-page";
import { PermissionSettingsPage } from "@/features/settings/pages/permission/permission.settings-page";
import { ProfileSettingsPage } from "@/features/settings/pages/profile/profile.settings-page";
import { SupportSettingsPage } from "@/features/settings/pages/support/support.settings-page";
import type { SettingNavKey } from "@/features/settings/types/settings-navs.type";
import type { ComponentType } from "react";

export const SETTINGS_PAGES_SSOT = {
  profile: ProfileSettingsPage,
  privacy: PermissionSettingsPage,
  notification: NotificationSettingsPage,
  appearance: AppearanceSettingsPage,
  language: LanguageSettingsPage,
  datetime: DatetimeSettingsPage,
  connected_device: ConnectedDeviceSettingsPage,
  connected_hardware: ConnectedHardwareSettingsPage,
  api_webhook: ApiWebhookSettingsPage,
  advanced: AdvancedSettingsPage,
  support: SupportSettingsPage,
  about: AboutSettingsPage,
} as const satisfies Partial<Record<SettingNavKey, ComponentType>>;
