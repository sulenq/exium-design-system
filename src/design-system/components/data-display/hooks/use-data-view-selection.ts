// src/design-system/components/data-display/hooks/use-data-view-selection.ts

import type {
  DataViewTableOnSelectedItemChange,
  FormattedListItem,
} from "@/design-system/components/data-display/data-view/data-view-table.type";
import { useMemo, useState } from "react";

export function useDataViewSelection(
  formattedListItems: FormattedListItem[],
  controlledSelectedItems?: FormattedListItem[],
  onSelectedItemChange?: DataViewTableOnSelectedItemChange,
) {
  // Internal state — only used in uncontrolled mode
  const [internalSelectedItems, setInternalSelectedItems] = useState<
    FormattedListItem[]
  >([]);
  const [internalIsAllItemsSelected, setAllItemsSelected] = useState(false);

  // Resolved selected items — controlled takes priority
  const isControlled = controlledSelectedItems !== undefined;
  const resolvedSelectedItems = isControlled
    ? controlledSelectedItems
    : internalSelectedItems;
  const resolvedIsAllItemsSelected = isControlled
    ? resolvedSelectedItems.length === formattedListItems.length &&
      formattedListItems.length > 0
    : internalIsAllItemsSelected;

  const selectedItemIds = useMemo(
    () => resolvedSelectedItems.map((i) => i.id),
    [resolvedSelectedItems],
  );

  function selectAllItems(isChecked: boolean) {
    const nextSelectedItems = isChecked ? formattedListItems : [];

    if (isControlled) {
      onSelectedItemChange?.({
        selectedItems: nextSelectedItems,
        selectedCurrentItem: nextSelectedItems[0] ?? formattedListItems[0],
      });
      return;
    }

    setAllItemsSelected(isChecked);
    setInternalSelectedItems(nextSelectedItems);

    // Fire callback in uncontrolled mode too
    onSelectedItemChange?.({
      selectedItems: nextSelectedItems,
      selectedCurrentItem: nextSelectedItems[0] ?? formattedListItems[0],
    });
  }

  function clearSelectedItems() {
    setAllItemsSelected(false);
    setInternalSelectedItems([]);
    onSelectedItemChange?.({
      selectedCurrentItem: undefined,
      selectedItems: [],
    });
  }

  function toggleItemSelection(item: FormattedListItem) {
    let nextSelectedItems: FormattedListItem[] = [];

    if (!isControlled) {
      setInternalSelectedItems((prev) => {
        const isSelected = prev.some((s) => s.id === item.id);
        nextSelectedItems = isSelected
          ? prev.filter((s) => s.id !== item.id)
          : [...prev, item];
        return nextSelectedItems;
      });

      setAllItemsSelected(
        nextSelectedItems.length === formattedListItems.length,
      );
    } else {
      // Controlled — compute next without setState
      const isSelected = resolvedSelectedItems.some((s) => s.id === item.id);
      nextSelectedItems = isSelected
        ? resolvedSelectedItems.filter((s) => s.id !== item.id)
        : [...resolvedSelectedItems, item];
    }

    onSelectedItemChange?.({
      selectedItems: nextSelectedItems,
      selectedCurrentItem: item,
    });
  }

  return {
    isAllItemsSelected: resolvedIsAllItemsSelected,
    selectedItemIds,
    selectedItems: resolvedSelectedItems,
    selectAllItems,
    clearSelectedItems,
    toggleItemSelection,
  };
}
