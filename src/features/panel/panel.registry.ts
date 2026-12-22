// src/features/panel/panel.registry.ts

import { OrderPanel } from "@/features/panel/components/panels/OrderPanel";
import { TablePanel } from "@/features/panel/components/panels/TablePanel";
import type { PanelRegistry } from "@/features/panel/types/panel.type";

export const PANEL_REGISTRY: PanelRegistry = {
  table: {
    component: TablePanel,
    titleKey: "panel.table.title",
  },
  order: {
    component: OrderPanel,
    titleKey: "panel.order.title",
  },
};

