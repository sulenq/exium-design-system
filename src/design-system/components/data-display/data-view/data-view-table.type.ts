// src/design-system/components/data-display/data-view/data-view-table.type.ts

import type {
  DataViewBatchActionsGenerator,
  DataViewDeclarativeItemAction,
  DataViewItemActionsGenerator,
} from "@/design-system/components/data-display/data-view/data-view.type";
import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import type { Dispatch, ReactNode, RefObject, SetStateAction } from "react";

export type DataViewTableColumnDataType = "string" | "number" | "date" | "time";

export type DataViewTableSortDirection = "asc" | "desc";

export type DataViewTableSortConfig = {
  columnKey?: string;
  direction: DataViewTableSortDirection;
};

export type DataViewTableSortHandler = (
  aValue: unknown,
  bValue: unknown,
  direction: DataViewTableSortDirection,
) => number;

export type DataViewTableColumn<T = Record<string, unknown>> = {
  key: string;
  th: ReactNode;
  /** Property key or selector returning the raw value for default text & primitive sorting. */
  accessor?: keyof T | ((row: T) => unknown);
  /** Lazy cell renderer — invoked only for rows currently mounted by the virtualizer. */
  cell?: (row: T, index: number) => ReactNode;
  dataType?: DataViewTableColumnDataType;
  sortable?: boolean;
  align?: "start" | "center" | "end";
  /** CSS grid track width (e.g. `"140px"`, `"minmax(160px, 1fr)"`). Defaults to `"auto"`. */
  width?: string;
  dim?: boolean | ((row: T, index: number) => boolean);
  headerCellProps?: StackProps;
  cellProps?: StackProps;
};

export type DataViewTableIndexedRow<T = Record<string, unknown>> = {
  id: string;
  row: T;
  originalIndex: number;
};

export type DataViewTableSelectionChangePayload<T = Record<string, unknown>> = {
  selectedIds: string[];
  selectedItems: T[];
  currentItem?: T;
};

export type DataViewTableOnSelectedChange<T = Record<string, unknown>> = (
  payload: DataViewTableSelectionChangePayload<T>,
) => void;

export type DataViewContextMenuState<T = Record<string, unknown>> = {
  item: T;
  rowId: string;
  point: { x: number; y: number };
};

export type DataViewModalHostState<T = Record<string, unknown>> = {
  item: T;
  rowId: string;
  action: DataViewDeclarativeItemAction<T>;
  modalKey: string;
};

export type DataViewTableRowProps<T = Record<string, unknown>> = {
  item: T;
  rowId: string;
  index: number;
  isItemSelected: boolean;
  isStickyMenuOpen: boolean;
  isContextMenuOpen: boolean;
  isLastRow?: boolean;
  measureRef?: (element: Element | null) => void;
  dataIndex?: number;
  styleProps?: StackProps;
};

export type DataViewTableRootProps<T = Record<string, unknown>> = Omit<
  StackProps,
  "page" | "columns"
> & {
  children: ReactNode;
  data: T[];
  columns: DataViewTableColumn<T>[];
  /** Row ID extractor. Defaults to `String(row.id ?? index)`. */
  getRowId?: (row: T, index: number) => string;
  /** Optional row dimming predicate. */
  getRowDim?: (row: T, index: number) => boolean;
  page?: number;
  pageSize?: number;
  /** Preferred initial sort column key (resilient to column reordering). */
  initialSortKey?: string;
  initialSortColumnIndex?: number;
  initialSortOrder?: DataViewTableSortDirection;
  /** Fired whenever sort state changes. */
  onSortChange?: (sort: DataViewTableSortConfig) => void;
  /** When true, skips client-side sorting so server order is preserved. Defaults to `Boolean(onSortChange)`. */
  manualSorting?: boolean;
  canBatchSelect?: boolean;
  selectedIds?: Set<string> | string[];
  onSelectedChange?: DataViewTableOnSelectedChange<T>;
  batchActions?: DataViewBatchActionsGenerator<T>[];
  itemActions?: DataViewItemActionsGenerator<T>[];
  withNumbering?: boolean;
  withStickyMenu?: boolean;
  rowContextMenu?: boolean;
  virtualized?: boolean;
  fixedItemHeight?: boolean;
  overscan?: number;
  /** First fetch without data: Body renders skeleton rows instead of items. */
  isLoading?: boolean;
  /** Request failed: Body renders StateRetry. */
  isError?: boolean;
  errorTitle?: string;
  errorDescription?: string;
  onRetry?: () => void;
  /** Rendered when there are no items. Defaults to StateNoData. */
  emptyState?: ReactNode;
  /** Border color used for header and row bottom dividers. Defaults to "border.subtle". */
  rowBorderColor?: StackProps["borderColor"];
};

export type DataViewTableHeaderProps = StackProps & {};

export type DataViewTableSortIconProps = {
  active: boolean;
  direction: DataViewTableSortDirection;
};

/** Stable table configuration and callbacks (isolated from selection/menu state). */
export type DataViewTableMetaContextValue<T = Record<string, unknown>> = {
  columns: DataViewTableColumn<T>[];
  sortedRows: DataViewTableIndexedRow<T>[];
  getRowDim?: (row: T, index: number) => boolean;
  page?: number;
  pageSize?: number;
  sortConfig: DataViewTableSortConfig;
  toggleSort: (columnKey: string) => void;
  batchActions: DataViewBatchActionsGenerator<T>[];
  itemActions: DataViewItemActionsGenerator<T>[];
  withNumbering: boolean;
  withStickyMenu: boolean;
  rowContextMenu: boolean;
  virtualized: boolean;
  fixedItemHeight: boolean;
  overscan: number;
  canBatchSelect: boolean;
  isLoading: boolean;
  isError: boolean;
  errorTitle?: string;
  errorDescription?: string;
  onRetry?: () => void;
  emptyState?: ReactNode;
  rowBorderColor?: StackProps["borderColor"];
  tableContainerRef: RefObject<HTMLDivElement | null>;
  tableContainerEl: HTMLDivElement | null;
  toggleRowSelection: (row: T, rowId: string) => void;
  selectAllItems: (isChecked: boolean) => void;
  clearSelectedItems: () => void;
  setActiveItemMenuId: Dispatch<SetStateAction<string | null>>;
  setActiveContextMenu: (context: DataViewContextMenuState<T> | null) => void;
  setModalHost: (host: DataViewModalHostState<T> | null) => void;
};

/** Fast-changing interactive state (subscribed only by Header/Body/triggers, not every Row). */
export type DataViewTableStateContextValue<T = Record<string, unknown>> = {
  selectedIdSet: Set<string>;
  selectedItemIds: string[];
  selectedItems: T[];
  isAllItemsSelected: boolean;
  activeItemMenuId: string | null;
  activeContextMenuId: string | null;
};

export type UseDataViewSortOptions<T = Record<string, unknown>> = {
  indexedRows: DataViewTableIndexedRow<T>[];
  columns: DataViewTableColumn<T>[];
  initialSortKey?: string;
  initialColumnIndex?: number;
  initialDirection?: DataViewTableSortDirection;
  manualSorting?: boolean;
  onSortChange?: (sort: DataViewTableSortConfig) => void;
};

export type UseDataViewSelectionOptions<T = Record<string, unknown>> = {
  indexedRows: DataViewTableIndexedRow<T>[];
  controlledSelectedIds?: Set<string> | string[];
  onSelectedChange?: DataViewTableOnSelectedChange<T>;
};
