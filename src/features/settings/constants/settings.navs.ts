// src/features/settings/constants/settings.navs.ts

import type { NavItem } from "@/shared/types/nav.type";
import {
  BellIcon,
  ClockIcon,
  CpuIcon,
  DevicesIcon,
  QuestionIcon,
  InfoIcon,
  TranslateIcon,
  LockIcon,
  MonitorIcon,
  PlugIcon,
  SlidersHorizontalIcon,
  UserCircleIcon,
  WebhooksLogoIcon,
} from "@phosphor-icons/react";

export const SETTINGS_NAVS_SSOT = {
  profile: {
    icon: UserCircleIcon,
    titleKey: "settings.profile.title",
    descriptionKey: "settings.profile.description",
  },
  privacy: {
    icon: LockIcon,
    titleKey: "settings.privacy.title",
    descriptionKey: "settings.privacy.description",
  },
  notification: {
    icon: BellIcon,
    titleKey: "settings.notification.title",
    descriptionKey: "settings.notification.description",
  },
  appearance: {
    icon: MonitorIcon,
    titleKey: "settings.appearance.title",
    descriptionKey: "settings.appearance.description",
  },
  language: {
    icon: TranslateIcon,
    titleKey: "settings.language.title",
    descriptionKey: "settings.language.description",
  },
  datetime: {
    icon: ClockIcon,
    titleKey: "settings.datetime.title",
    descriptionKey: "settings.datetime.description",
  },
  integration: {
    icon: PlugIcon,
    titleKey: "settings.integration.title",
    descriptionKey: "settings.integration.description",
  },
  connected_device: {
    icon: DevicesIcon,
    titleKey: "settings.connected_device.title",
    descriptionKey: "settings.connected_device.description",
  },
  connected_hardware: {
    icon: CpuIcon,
    titleKey: "settings.connected_hardware.title",
    descriptionKey: "settings.connected_hardware.description",
  },
  api_webhook: {
    icon: WebhooksLogoIcon,
    titleKey: "settings.api_webhook.title",
    descriptionKey: "settings.api_webhook.description",
  },
  advanced: {
    icon: SlidersHorizontalIcon,
    titleKey: "settings.advanced.title",
    descriptionKey: "settings.advanced.description",
  },
  support: {
    icon: QuestionIcon,
    titleKey: "settings.support.title",
    descriptionKey: "settings.support.description",
  },
  about: {
    icon: InfoIcon,
    titleKey: "settings.about.title",
    descriptionKey: "settings.about.description",
  },
} as const satisfies Record<string, NavItem>;
