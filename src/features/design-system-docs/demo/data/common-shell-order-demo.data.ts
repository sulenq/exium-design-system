// src/features/design-system-docs/components/demo/common-shell-order/common-shell-order-demo.data.ts

import type {
  FloorPlanData,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import type {
  DemoCartItem,
  DemoCartMenuGroup,
  DemoDiscountOption,
  DemoOrderCartContextValue,
  DemoOrderItem,
  DemoTableOption,
} from "@/features/design-system-docs/types/demo.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import { createContext, useContext } from "react";

export const ORDER_GRID_MIN_CARD_WIDTH_PX = 300;
export const ORDER_GRID_GAP_PX = 12; // matches gap={3}
export const ORDER_GRID_PADDING_X_PX = 48; // matches px={6} left + right

export const DEMO_ORDER_CATEGORIES = [
  { key: "all", label: "All", count: 40 },
  { key: "coffee", label: "Coffee", count: 12 },
  { key: "main", label: "Main course", count: 8 },
  { key: "drinks", label: "Drinks", count: 14 },
  { key: "desserts", label: "Desserts", count: 6 },
];

export const DEMO_ORDER_ITEMS: DemoOrderItem[] = [
  {
    id: "americano",
    name: "Americano",
    price: 3.5,
    category: "coffee",
    isIced: true,
    tint: "#4A2C20",
    note: "No Sugar, Less Sugar",
  },
  {
    id: "cafe-latte",
    name: "Cafe Latte",
    price: 4.5,
    category: "coffee",
    isIced: true,
    tint: "#B68452",
    note: "Regular, Fresh Milk",
  },
  {
    id: "spanish-latte",
    name: "Spanish Latte",
    price: 5.0,
    category: "coffee",
    isIced: true,
    tint: "#C68642",
    note: "Regular, Sweet Milk",
  },
  {
    id: "caramel-latte",
    name: "Caramel Latte",
    price: 4.8,
    category: "coffee",
    isIced: true,
    tint: "#B0703B",
    note: "Regular, Caramel Drizzle",
  },
  {
    id: "vanilla-latte",
    name: "Vanilla Latte",
    price: 4.5,
    category: "coffee",
    isIced: true,
    tint: "#C99E67",
    note: "Large, Oat Milk",
  },
  {
    id: "regal-latte",
    name: "Regal Latte",
    price: 5.0,
    category: "coffee",
    isIced: true,
    tint: "#A66A38",
    note: "Regular, Extra Crumble",
  },
  {
    id: "brown-sugar-latte",
    name: "Brown Sugar Latte",
    price: 5.2,
    category: "coffee",
    isIced: true,
    tint: "#8B5A2B",
    note: "Less Ice, Less Sugar",
  },
  {
    id: "cappuccino",
    name: "Cappuccino",
    price: 4.0,
    category: "coffee",
    isIced: false,
    tint: "#D4B48C",
    note: "Hot, Extra Foam",
  },
  {
    id: "single-espresso",
    name: "Single Espresso",
    price: 3.0,
    category: "coffee",
    isIced: false,
    tint: "#3B2219",
    note: "Hot, No Sugar",
  },
  {
    id: "mocha",
    name: "Mocha",
    price: 4.8,
    category: "coffee",
    isIced: true,
    tint: "#6F4E37",
    note: "Regular, Extra Shot",
  },
  {
    id: "orange-espresso-tonic",
    name: "Orange Espresso Tonic",
    price: 5.5,
    category: "drinks",
    isIced: true,
    tint: "#D98A2B",
    note: "Iced, Fresh Orange",
  },
  {
    id: "cold-brew-strawberry",
    name: "Cold Brew Strawberry",
    price: 5.5,
    category: "drinks",
    isIced: true,
    tint: "#9E3B3B",
    note: "Iced, Light Sweet",
  },
];

export const DEMO_INITIAL_CART: DemoCartItem[] = [
  {
    lineId: "americano__iced-less-sugar",
    id: "americano",
    name: "Americano",
    price: 3.5,
    category: "coffee",
    isIced: true,
    tint: "#4A2C20",
    note: "Iced, Less Sugar",
    qty: 2,
  },
  {
    lineId: "americano__hot-regular",
    id: "americano",
    name: "Americano",
    price: 3.5,
    category: "coffee",
    isIced: false,
    tint: "#4A2C20",
    note: "Hot, Regular",
    qty: 1,
  },
  {
    lineId: "vanilla-latte__large-oat-milk",
    id: "vanilla-latte",
    name: "Vanilla Latte",
    price: 4.5,
    category: "coffee",
    isIced: true,
    tint: "#C99E67",
    note: "Large, Oat Milk",
    qty: 4,
  },
  {
    lineId: "croisant__almond-one",
    id: "croisant",
    name: "Croisant",
    price: 4.5,
    category: "pastry",
    isIced: true,
    tint: "#C99E67",
    note: "Almond one",
    qty: 1,
  },
  {
    lineId: "mocha__regular-extra-shot",
    id: "mocha",
    name: "Mocha",
    price: 4.8,
    category: "coffee",
    isIced: true,
    tint: "#6F4E37",
    note: "Regular, Extra Shot",
    qty: 2,
  },
];

export const DEMO_DISCOUNTS: DemoDiscountOption[] = [
  {
    id: "member-10",
    name: "Member 10%",
    description: "Potongan khusus member terdaftar",
    kind: "percent",
    value: 10,
  },
  {
    id: "happy-hour-15",
    name: "Happy Hour 15%",
    description: "Berlaku pukul 14.00 - 17.00",
    kind: "percent",
    value: 15,
  },
  {
    id: "voucher-promo",
    name: "Voucher Promo",
    description: "Potongan langsung per transaksi",
    kind: "fixed",
    value: 5,
  },
];

export const DEMO_TABLES: DemoTableOption[] = [
  { id: "table-1", number: "T1", capacity: 2, occupied: false, zone: "Indoor" },
  { id: "table-2", number: "T2", capacity: 2, occupied: true, zone: "Indoor" },
  { id: "table-3", number: "T3", capacity: 4, occupied: false, zone: "Indoor" },
  { id: "table-4", number: "T4", capacity: 4, occupied: false, zone: "Indoor" },
  { id: "table-5", number: "T5", capacity: 6, occupied: true, zone: "Indoor" },
  { id: "table-6", number: "T6", capacity: 2, occupied: false, zone: "Window" },
  {
    id: "table-7",
    number: "T7",
    capacity: 4,
    occupied: false,
    zone: "Terrace",
  },
  {
    id: "table-8",
    number: "T8",
    capacity: 4,
    occupied: false,
    zone: "Terrace",
  },
];

export const DEMO_CAFE_FLOORS: FloorPlanData[] = [
  {
    id: "cafe-fl-1",
    name: "Main Floor",
    level: 1,
    elevationY: 0,
    width: 14,
    depth: 10,
    segments: [
      { id: "wall-top", kind: "wall", x1: -7, z1: -5, x2: 7, z2: -5 },
      { id: "wall-right", kind: "wall", x1: 7, z1: -5, x2: 7, z2: 5 },
      { id: "wall-bottom", kind: "glass-wall", x1: -7, z1: 5, x2: 7, z2: 5 },
      { id: "wall-left", kind: "wall", x1: -7, z1: -5, x2: -7, z2: 5 },
    ],
  },
];

export const DEMO_CAFE_OBJECTS: PlacedFloorplanObject[] = [
  {
    id: "table-1",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T1",
    x: -4.5,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "ellipse",
      width: 1.2,
      depth: 1.2,
      seating: { top: 1, right: 0, bottom: 1, left: 0 },
    },
  },
  {
    id: "table-2",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T2",
    x: -1.5,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "warning",
    occupied: true,
    meta: {
      shape: "ellipse",
      width: 1.2,
      depth: 1.2,
      seating: { top: 1, right: 0, bottom: 1, left: 0 },
    },
  },
  {
    id: "table-3",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T3",
    x: 1.5,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
  {
    id: "table-4",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T4",
    x: 4.6,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
  {
    id: "table-5",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T5",
    x: -4.2,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "warning",
    occupied: true,
    meta: {
      shape: "rectangle",
      width: 2.4,
      depth: 1.2,
      seating: { top: 3, right: 0, bottom: 3, left: 0 },
    },
  },
  {
    id: "table-6",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T6",
    x: -0.8,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "ellipse",
      width: 1.2,
      depth: 1.2,
      seating: { top: 1, right: 0, bottom: 1, left: 0 },
    },
  },
  {
    id: "table-7",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T7",
    x: 2.0,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
  {
    id: "table-8",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T8",
    x: 4.9,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
];

export const formatIdr = (amount: number): string => `Rp.${amount.toFixed(0)}`;

export const buildLineId = (item: DemoOrderItem): string => {
  const noteKey = (item.note ?? "default").toLowerCase().replace(/\s+/g, "-");
  return `${item.id}__${noteKey}`;
};

// Hardcoded stackable discounts calculated before tax.
// Tax/discount ordering policy should come from owner configuration later.
export const calculateDiscountTotal = (
  subtotal: number,
  appliedDiscountIds: string[],
): number => {
  if (subtotal <= 0 || isEmptyArray(appliedDiscountIds)) return 0;

  const rawDiscount = appliedDiscountIds.reduce((sum, id) => {
    const option = DEMO_DISCOUNTS.find((entry) => entry.id === id);
    if (!option) return sum;
    if (option.kind === "percent") {
      return sum + subtotal * (option.value / 100);
    }
    return sum + option.value;
  }, 0);

  return Math.min(rawDiscount, subtotal);
};

export const groupCartItemsByMenu = (
  items: DemoCartItem[],
): DemoCartMenuGroup[] => {
  const groups = new Map<string, DemoCartMenuGroup>();

  for (const item of items) {
    const existing = groups.get(item.id);
    if (existing) {
      existing.totalQty += item.qty;
      existing.totalPrice += item.price * item.qty;
      existing.lines.push(item);
      continue;
    }

    groups.set(item.id, {
      menuId: item.id,
      name: item.name,
      tint: item.tint,
      totalQty: item.qty,
      totalPrice: item.price * item.qty,
      lines: [item],
    });
  }

  return Array.from(groups.values());
};

export const OrderCartContext = createContext<DemoOrderCartContextValue | null>(
  null,
);

export const useOrderCart = (): DemoOrderCartContextValue => {
  const ctx = useContext(OrderCartContext);
  if (!ctx) {
    throw new Error("useOrderCart must be used within OrderCartContext");
  }
  return ctx;
};

// -------------------------------------------------------------------------------------
