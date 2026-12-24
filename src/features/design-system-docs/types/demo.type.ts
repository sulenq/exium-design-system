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
  qty: number;
};

export type DemoOrderCartContextValue = {
  items: DemoCartItem[];
  addItem: (item: DemoOrderItem) => void;
  updateQty: (id: string, delta: number) => void;
};
