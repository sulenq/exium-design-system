// src/shared/constants/app.navs.ts

import type { NavItem } from "@/shared/types/nav.type";
import {
  BookOpenIcon,
  ChartBarIcon,
  ChartLineIcon,
  ChartPieIcon,
  ClockIcon,
  CookingPotIcon,
  FileTextIcon,
  GearSixIcon,
  HandCoinsIcon,
  LinkSimpleIcon,
  PackageIcon,
  PercentIcon,
  PlusCircleIcon,
  QrCodeIcon,
  ReceiptIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  StorefrontIcon,
  TableIcon,
  TreeStructureIcon,
  UserGearIcon,
  UsersIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react";

export const APP_NAVS_SSOT = {
  // Dashboard
  dashboard: {
    icon: ChartPieIcon,
    title: "Dashboard",
    pathname: "",
  },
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
  staff_shift: {
    icon: ClockIcon,
    title: "Shift",
    pathname: "",
    permission: "shiftDashboard.view",
  },

  // Operasional
  operational: {
    icon: UsersThreeIcon,
    title: "Operasional",
    pathname: "",
  },
  order_create: {
    icon: ShoppingCartIcon,
    title: "Buat Pesanan",
    pathname: "",
    permission: "order.create",
  },
  tables_bill: {
    icon: TableIcon,
    title: "Meja & Bill",
    pathname: "",
    permission: "table.view",
  },
  kitchen: {
    icon: CookingPotIcon,
    title: "Dapur",
    pathname: "",
    permission: "kitchen.view",
  },
  order_history: {
    icon: ReceiptIcon,
    title: "Riwayat Transaksi",
    pathname: "",
    permission: "order.view",
  },
  shift: {
    icon: ClockIcon,
    title: "Shift",
    pathname: "",
    permission: "shift.manage",
  },

  // Manajemen
  management: {
    icon: TreeStructureIcon,
    title: "Manajemen",
    pathname: "",
  },
  menu: {
    icon: BookOpenIcon,
    title: "Menu",
    pathname: "",
    permission: "menu.view",
  },
  inventory: {
    icon: PackageIcon,
    title: "Stok",
    pathname: "",
    permission: "inventory.view",
  },
  reports: {
    icon: FileTextIcon,
    title: "Laporan",
    pathname: "",
    permission: "report.view",
  },
  customers: {
    icon: UsersIcon,
    title: "Pelanggan",
    pathname: "",
    permission: "customer.view",
  },
  staff: {
    icon: UserGearIcon,
    title: "Staf",
    pathname: "",
    permission: "staff.view",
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
  },

  // Outlet
  outlet: {
    icon: StorefrontIcon,
    title: "Outlet",
    pathname: "",
    permission: "outlet.view",
  },
  outlet_profile: {
    icon: HandCoinsIcon,
    title: "Profil Outlet",
    pathname: "",
    permission: "outlet.view",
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
  },
  outlet_tax: {
    icon: PercentIcon,
    title: "Pajak & Biaya",
    pathname: "",
    permission: "outlet.tax.view",
  },
  outlet_add: {
    icon: PlusCircleIcon,
    title: "Tambah Cabang",
    pathname: "",
    permission: "owner-only",
  },
} as const satisfies Record<string, NavItem>;

// Admin / Internal Navigation removed — use APP_NAVS_SSOT directly
