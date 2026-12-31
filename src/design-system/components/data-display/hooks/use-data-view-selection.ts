// src/design-system/components/data-display/hooks/use-data-view-selection.ts

import type { UseDataViewSelectionOptions } from "@/design-system/components/data-display/data-view/data-view-table.type";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export function useDataViewSelection<T>(
  options: UseDataViewSelectionOptions<T>,
) {
  // Options
  const { indexedRows, controlledSelectedIds, onSelectedChange } = options;

  // States (uncontrolled fallback)
  const [internalSelectedIds, setInternalSelectedIds] = useState<Set<string>>(
    () => new Set(),
  );

  // Derived Values
  const isControlled = controlledSelectedIds !== undefined;

  const selectedIdSet = useMemo<Set<string>>(() => {
    if (!isControlled) return internalSelectedIds;
    if (controlledSelectedIds instanceof Set) return controlledSelectedIds;
    return new Set(controlledSelectedIds);
  }, [isControlled, controlledSelectedIds, internalSelectedIds]);

  const selectedItemIds = useMemo(
    () => Array.from(selectedIdSet),
    [selectedIdSet],
  );

  const selectedItems = useMemo<T[]>(() => {
    if (selectedIdSet.size === 0) return [];
    const result: T[] = [];
    for (const entry of indexedRows) {
      if (selectedIdSet.has(entry.id)) {
        result.push(entry.row);
      }
    }
    return result;
  }, [indexedRows, selectedIdSet]);

  const isAllItemsSelected = useMemo(
    () =>
      indexedRows.length > 0 &&
      indexedRows.every((entry) => selectedIdSet.has(entry.id)),
    [indexedRows, selectedIdSet],
  );

  // Refs — sync after commit so handlers stay reference-stable without touching refs during render
  const indexedRowsRef = useRef(indexedRows);
  const selectedIdSetRef = useRef(selectedIdSet);
  const isControlledRef = useRef(isControlled);
  const onSelectedChangeRef = useRef(onSelectedChange);

  useEffect(() => {
    indexedRowsRef.current = indexedRows;
    selectedIdSetRef.current = selectedIdSet;
    isControlledRef.current = isControlled;
    onSelectedChangeRef.current = onSelectedChange;
  }, [indexedRows, selectedIdSet, isControlled, onSelectedChange]);

  const emitChange = useCallback((nextSet: Set<string>, currentItem?: T) => {
    const nextIds = Array.from(nextSet);
    const nextItems: T[] = [];
    for (const entry of indexedRowsRef.current) {
      if (nextSet.has(entry.id)) {
        nextItems.push(entry.row);
      }
    }
    onSelectedChangeRef.current?.({
      selectedIds: nextIds,
      selectedItems: nextItems,
      currentItem,
    });
  }, []);

  const selectAllItems = useCallback(
    (isChecked: boolean) => {
      const nextSet = isChecked
        ? new Set(indexedRowsRef.current.map((entry) => entry.id))
        : new Set<string>();

      if (!isControlledRef.current) {
        selectedIdSetRef.current = nextSet;
        setInternalSelectedIds(nextSet);
      }
      emitChange(nextSet, indexedRowsRef.current[0]?.row);
    },
    [emitChange],
  );

  const clearSelectedItems = useCallback(() => {
    const nextSet = new Set<string>();
    if (!isControlledRef.current) {
      selectedIdSetRef.current = nextSet;
      setInternalSelectedIds(nextSet);
    }
    emitChange(nextSet, undefined);
  }, [emitChange]);

  const toggleRowSelection = useCallback(
    (row: T, rowId: string) => {
      const nextSet = new Set(selectedIdSetRef.current);
      if (nextSet.has(rowId)) {
        nextSet.delete(rowId);
      } else {
        nextSet.add(rowId);
      }

      if (!isControlledRef.current) {
        selectedIdSetRef.current = nextSet;
        setInternalSelectedIds(nextSet);
      }
      emitChange(nextSet, row);
    },
    [emitChange],
  );

  return {
    selectedIdSet,
    selectedItemIds,
    selectedItems,
    isAllItemsSelected,
    selectAllItems,
    clearSelectedItems,
    toggleRowSelection,
  };
}
