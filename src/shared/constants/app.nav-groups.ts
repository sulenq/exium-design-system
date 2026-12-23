// src/shared/constants/app.nav-groups.ts

import type { AdminAppNavKey, AppNavKey } from "@/shared/types/app-navs.type";
import type { NavGroup } from "@/shared/types/nav.type";

export const APP_NAV_GROUPS_LIST: NavGroup<AppNavKey>[] = [
  {
    title: "Dashboard",
    items: [
      { key: "dashboard_business" },
      { key: "dashboard_outlet" },
      { key: "dashboard_shift" },
    ],
  },
  {
    title: "Operasional",
    items: [
      { key: "order_create" },
      { key: "tables_bill" },
      { key: "kitchen" },
      { key: "order_history" },
      { key: "shift" },
    ],
  },
  {
    title: "Manajemen",
    items: [
      { key: "menu" },
      { key: "inventory" },
      { key: "reports" },
      { key: "customers" },
      { key: "staff" },
      { key: "roles" },
      { key: "settings" },
    ],
  },
  {
    title: "Outlet",
    items: [
      { key: "outlet_profile" },
      { key: "outlet_tables_qr" },
      { key: "outlet_channels" },
      { key: "outlet_tax" },
      { key: "outlet_add" },
    ],
  },
];

export const APP_OTHER_NAV_GROUPS_LIST: NavGroup<AppNavKey>[] = [];

export const INTERNAL_APP_NAV_GROUPS_LIST: NavGroup<AdminAppNavKey>[] = [
  {
    items: [{ key: "docs" }, { key: "components" }, { key: "demo" }],
  },
];

export const INTERNAL_APP_OTHER_NAV_GROUPS_LIST: NavGroup<AdminAppNavKey>[] = [
  {
    items: [],
  },
];
