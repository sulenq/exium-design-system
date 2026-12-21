// src/features/settings/constants/settings.nav-groups.ts

import type { SettingNavKey } from "@/features/settings/types/settings-navs.type";
import type { NavGroup } from "@/shared/types/nav.type";

export const SETTINGS_NAV_GROUPS_LIST: NavGroup<SettingNavKey>[] = [
  {
    titleKey: "settings.group.account.title",
    items: [{ key: "profile" }, { key: "privacy" }, { key: "notification" }],
  },

  {
    titleKey: "settings.group.preferences.title",
    items: [{ key: "appearance" }, { key: "language" }, { key: "datetime" }],
  },

  {
    titleKey: "settings.group.system.title",
    items: [
      {
        key: "integration",
        children: [
          { key: "connected_device" },
          { key: "connected_hardware" },
          { key: "api_webhook" },
        ],
      },
      { key: "advanced" },
    ],
  },

  {
    titleKey: "settings.group.help.title",
    items: [{ key: "support" }, { key: "about" }],
  },
];
