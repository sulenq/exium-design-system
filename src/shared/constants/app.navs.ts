// src/shared/constants/app.navs.ts

import type { NavItem } from "@/shared/types/nav.type";
import {
  BookOpenIcon,
  ChartBarIcon,
  ChartLineIcon,
  ClockIcon,
  CookingPotIcon,
  FileTextIcon,
  GearSixIcon,
  LinkSimpleIcon,
  PackageIcon,
  PercentIcon,
  PlusCircleIcon,
  QrCodeIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  SparkleIcon,
  StackIcon,
  StorefrontIcon,
  TableIcon,
  UserGearIcon,
  UsersIcon,
} from "@phosphor-icons/react";

export const APP_NAVS_SSOT = {
  // Dashboard
  dashboard_business: {
    icon: ChartLineIcon,
    title: "Bisnis",
    pathname: "",
    permission: "businessDashboard.view",
  },
  dashboard_outlet: {
    icon: ChartBarIcon,
    title: "Outlet",
    pathname: "",
    permission: "outletDashboard.view",
  },
  dashboard_shift: {
    icon: ClockIcon,
    title: "Shift",
    pathname: "",
    permission: "shiftDashboard.view",
  },

  // Operasional
  order_create: {
    icon: ShoppingCartIcon,
    title: "Buat Pesanan",
    pathname: "",
    permission: "order.create",
    actions: ["payment.receive"],
  },
  tables_bill: {
    icon: TableIcon,
    title: "Meja & Bill",
    pathname: "",
    permission: "table.view",
    actions: ["bill.view", "bill.close", "table.clear", "order.void.request"],
  },
  kitchen: {
    icon: CookingPotIcon,
    title: "Dapur",
    pathname: "",
    permission: "kitchen.view",
    actions: ["kitchen.update"],
  },
  order_history: {
    icon: ReceiptIcon,
    title: "Riwayat Transaksi",
    pathname: "",
    permission: "order.view",
    actions: ["order.void.request", "order.void.approve"],
  },
  shift: {
    icon: ClockIcon,
    title: "Shift",
    pathname: "",
    permission: "shift.manage",
  },

  // Manajemen
  menu: {
    icon: BookOpenIcon,
    title: "Menu",
    pathname: "",
    permission: "menu.view",
    actions: [
      "menu.create",
      "menu.edit",
      "menu.delete",
      "menu.price.edit",
      "menu.availability.edit",
    ],
  },
  inventory: {
    icon: PackageIcon,
    title: "Stok",
    pathname: "",
    permission: "inventory.view",
    actions: ["inventory.edit", "inventory.wastage.create"],
  },
  reports: {
    icon: FileTextIcon,
    title: "Laporan",
    pathname: "",
    permission: "report.view",
    actions: ["report.export"],
  },
  customers: {
    icon: UsersIcon,
    title: "Pelanggan",
    pathname: "",
    permission: "customer.view",
    actions: ["customer.edit"],
  },
  staff: {
    icon: UserGearIcon,
    title: "Staf",
    pathname: "",
    permission: "staff.view",
    actions: ["staff.manage"],
  },
  roles: {
    icon: ShieldCheckIcon,
    title: "Peran & Akses",
    pathname: "",
    permission: "owner-only",
  },
  settings: {
    icon: GearSixIcon,
    title: "Pengaturan",
    pathname: "",
    permission: "settings.view",
    actions: ["settings.edit"],
  },

  // Outlet
  outlet_profile: {
    icon: StorefrontIcon,
    title: "Profil Outlet",
    pathname: "",
    permission: "outlet.view",
    actions: ["outlet.edit"],
  },
  outlet_tables_qr: {
    icon: QrCodeIcon,
    title: "Meja & QR",
    pathname: "",
    permission: "table.manage",
  },
  outlet_channels: {
    icon: LinkSimpleIcon,
    title: "Channel Pesanan",
    pathname: "",
    permission: "outlet.view",
    actions: ["outlet.edit"],
  },
  outlet_tax: {
    icon: PercentIcon,
    title: "Pajak & Biaya",
    pathname: "",
    permission: "outlet.tax.view",
    actions: ["outlet.tax.edit"],
  },
  outlet_add: {
    icon: PlusCircleIcon,
    title: "Tambah Cabang",
    pathname: "",
    permission: "owner-only",
  },
} as const satisfies Record<string, NavItem>;

// Admin / Internal Navigation
export const INTERNAL_APP_NAVS_SSOT = {
  docs: {
    icon: BookOpenIcon,
    title: "Documentation",
    pathname: ".",
  },
  components: {
    icon: StackIcon,
    title: "Components",
    pathname: ".",
  },
  demo: {
    icon: SparkleIcon,
    title: "Demo Showcase",
    pathname: ".",
  },
} as const satisfies Record<string, NavItem>;
