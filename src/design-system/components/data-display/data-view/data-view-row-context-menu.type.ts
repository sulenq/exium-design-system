// src/design-system/components/data-display/data-view/data-view-row-context-menu.type.ts

import type { DataViewItemActionsGenerator } from "@/design-system/components/data-display/data-view/data-view.type";

export type DataViewRowContextMenuProps<T = Record<string, unknown>> = {
  item: T;
  rowId: string;
  itemActions?: DataViewItemActionsGenerator<T>[];
  point: { x: number; y: number } | null;
  onClose: () => void;
};
