// src/shared/constants/app.nav-groups.ts

import type { AppNavKey } from "@/shared/types/app-navs.type";
import type { NavGroup } from "@/shared/types/nav.type";

// export const APP_NAV_GROUPS_LIST: NavGroup<AppNavKey>[] = [
//   {
//     title: "Dashboard",
//     items: [{ key: "dashboard_business" }, { key: "dashboard_outlet" }],
//   },
//   {
//     title: "Operasional",
//     items: [
//       { key: "order_create" },
//       { key: "tables_bill" },
//       { key: "kitchen" },
//       { key: "order_history" },
//       { key: "shift" },
//     ],
//   },
//   {
//     title: "Manajemen",
//     items: [
//       { key: "menu" },
//       { key: "inventory" },
//       { key: "reports" },
//       { key: "customers" },
//       { key: "staff" },
//       { key: "roles" },
//       { key: "staff_shift" },
//       { key: "settings" },
//     ],
//   },
//   {
//     title: "Outlet",
//     items: [
//       { key: "outlet_profile" },
//       { key: "outlet_tables_qr" },
//       { key: "outlet_channels" },
//       { key: "outlet_tax" },
//       { key: "outlet_add" },
//     ],
//   },
// ];

export const APP_NAV_GROUPS_LIST: NavGroup<AppNavKey>[] = [
  {
    items: [
      {
        key: "dashboard",
        children: [
          {
            key: "dashboard_business",
            children: [
              { key: "order_create" },
              { key: "tables_bill" },
              { key: "kitchen" },
              { key: "order_history" },
              { key: "shift" },
            ],
          },
          { key: "dashboard_outlet" },
        ],
      },
      {
        key: "operational",
        children: [
          { key: "order_create" },
          { key: "tables_bill" },
          { key: "kitchen" },
          { key: "order_history" },
          { key: "shift" },
        ],
      },
      {
        key: "management",
        children: [
          { key: "menu" },
          { key: "inventory" },
          { key: "reports" },
          { key: "customers" },
          { key: "staff" },
          { key: "roles" },
          { key: "staff_shift" },
          { key: "settings" },
        ],
      },
      {
        key: "outlet",
        children: [
          { key: "outlet_profile" },
          { key: "outlet_tables_qr" },
          { key: "outlet_channels" },
          { key: "outlet_tax" },
          { key: "outlet_add" },
        ],
      },
    ],
  },
];
