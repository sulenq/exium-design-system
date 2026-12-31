// src/design-system/components/data-display/hooks/use-data-view-sort.ts

import type {
  DataViewTableColumn,
  DataViewTableSortConfig,
  DataViewTableSortHandler,
  UseDataViewSortOptions,
} from "@/design-system/components/data-display/data-view/data-view-table.type";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const sortHandlers: Record<string, DataViewTableSortHandler> = {
  string: (aValue, bValue, direction) =>
    direction === "asc"
      ? String(aValue ?? "").localeCompare(String(bValue ?? ""))
      : String(bValue ?? "").localeCompare(String(aValue ?? "")),

  number: (aValue, bValue, direction) =>
    direction === "asc"
      ? Number(aValue ?? 0) - Number(bValue ?? 0)
      : Number(bValue ?? 0) - Number(aValue ?? 0),

  date: (aValue, bValue, direction) => {
    const dateA = aValue ? new Date(aValue as string).getTime() : NaN;
    const dateB = bValue ? new Date(bValue as string).getTime() : NaN;

    if (isNaN(dateA) && isNaN(dateB)) return 0;
    if (isNaN(dateA)) return direction === "asc" ? 1 : -1;
    if (isNaN(dateB)) return direction === "asc" ? -1 : 1;

    return direction === "asc" ? dateA - dateB : dateB - dateA;
  },

  time: (aValue, bValue, direction) =>
    direction === "asc"
      ? String(aValue ?? "").localeCompare(String(bValue ?? ""))
      : String(bValue ?? "").localeCompare(String(aValue ?? "")),
};

export function getDataViewColumnValue<T>(
  column: DataViewTableColumn<T>,
  row: T,
): unknown {
  if (!column.accessor) return undefined;
  if (typeof column.accessor === "function") return column.accessor(row);
  return row[column.accessor];
}

export function useDataViewSort<T>(options: UseDataViewSortOptions<T>) {
  // Options
  const {
    indexedRows,
    columns,
    initialSortKey,
    initialColumnIndex,
    initialDirection = "asc",
    manualSorting = false,
    onSortChange,
  } = options;

  // Derived initial sort key (supports both key and legacy column index)
  const resolvedInitialKey =
    initialSortKey ??
    (initialColumnIndex !== undefined
      ? columns[initialColumnIndex]?.key
      : undefined);

  // States
  const [sortConfig, setSortConfig] = useState<DataViewTableSortConfig>({
    columnKey: resolvedInitialKey,
    direction: initialDirection,
  });

  // Refs — sync after commit so callbacks stay reference-stable without touching refs during render
  const sortConfigRef = useRef(sortConfig);
  const onSortChangeRef = useRef(onSortChange);

  useEffect(() => {
    sortConfigRef.current = sortConfig;
    onSortChangeRef.current = onSortChange;
  }, [sortConfig, onSortChange]);

  // Handlers
  const toggleSort = useCallback((columnKey: string) => {
    const prev = sortConfigRef.current;
    let next: DataViewTableSortConfig;

    if (prev.columnKey === columnKey) {
      if (prev.direction === "asc") {
        next = { columnKey, direction: "desc" };
      } else {
        next = { columnKey: undefined, direction: "asc" };
      }
    } else {
      next = { columnKey, direction: "asc" };
    }

    sortConfigRef.current = next;
    setSortConfig(next);
    onSortChangeRef.current?.(next);
  }, []);

  // Derived Values — Schwartzian transform: extract primitive value once per row
  const sortedRows = useMemo(() => {
    if (manualSorting || !sortConfig.columnKey) return indexedRows;

    const column = columns.find((col) => col.key === sortConfig.columnKey);
    if (!column?.accessor) return indexedRows;

    const handler =
      sortHandlers[column.dataType ?? "string"] ?? sortHandlers.string;

    return indexedRows
      .map((entry) => ({
        entry,
        value: getDataViewColumnValue(column, entry.row),
      }))
      .sort((a, b) => handler(a.value, b.value, sortConfig.direction))
      .map((decorated) => decorated.entry);
  }, [indexedRows, columns, sortConfig, manualSorting]);

  return { sortConfig, toggleSort, sortedRows };
}
