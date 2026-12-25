// src/features/root/types/demo.type.ts

import type { ComponentType } from "react";

export type DemoPaletteItem = {
  palette: string;
  label: string;
  category: string;
};

export type DemoSectionHeaderProps = {
  title: string;
  icon: ComponentType<{ size?: string | number; className?: string }>;
  description?: string;
};

export type DemoOrderItem = {
  id: string;
  name: string;
  price: number;
  category: string;
  isIced: boolean;
  tint: string;
  note?: string;
};

export type DemoCartItem = DemoOrderItem & {
  lineId: string;
  qty: number;
};

export type DemoCartMenuGroup = {
  menuId: string;
  name: string;
  tint: string;
  totalQty: number;
  totalPrice: number;
  lines: DemoCartItem[];
};

export type DemoDiscountKind = "percent" | "fixed";

export type DemoDiscountOption = {
  id: string;
  name: string;
  description: string;
  kind: DemoDiscountKind;
  value: number;
};

export type DemoTableOption = {
  id: string;
  number: string;
  capacity: number;
  occupied: boolean;
  zone: string;
};

export type DemoTableViewMode = "list" | "floorplan";

export type DemoOrderCartContextValue = {
  items: DemoCartItem[];
  selectedTableId: string | null;
  appliedDiscountIds: string[];
  addItem: (item: DemoOrderItem) => void;
  updateQty: (lineId: string, delta: number) => void;
  selectTable: (tableId: string | null) => void;
  toggleDiscount: (discountId: string) => void;
};
