// src/design-system/components/data-display/data-view/data-view-item-actions.type.ts

import type { DataViewItemActionsGenerator } from "@/design-system/components/data-display/data-view/data-view.type";

export type {
  DataViewItemActionsGenerator,
  DataViewItemActionsTriggerProps,
} from "@/design-system/components/data-display/data-view/data-view.type";

export type DataViewItemActionsMenuContentProps<T = Record<string, unknown>> = {
  item: T;
  rowId: string;
  itemActions?: DataViewItemActionsGenerator<T>[];
  onActionClick?: () => void;
};
