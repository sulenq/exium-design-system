// src/design-system/components/data-display/data-view/data-view.type.ts

import type { IconButtonProps } from "@/design-system/components/button/button/button.type";
import type { SelectProps } from "@/design-system/components/input/select-input/select.type";
import type { ActionBarRootProps } from "@/design-system/components/overlay/action-bar/action-bar.type";
import type { MenuRootProps, StackProps } from "@chakra-ui/react";
import type { IconWeight } from "@phosphor-icons/react";
import type { ComponentType, ReactElement, ReactNode } from "react";

export type ActionIconType =
  | ComponentType<{
      size?: string | number;
      className?: string;
      [key: string]: unknown;
    }>
  | ReactNode;

export type DataViewModalActionConfig<T = Record<string, unknown>> = {
  triggerComponent:
    | ReactElement<{ children?: ReactNode }>
    | ((
        item: T,
        rowId: string,
      ) => ReactElement<{ children?: ReactNode }> | null | undefined);
};

export type DataViewDeclarativeItemAction<T = Record<string, unknown>> = {
  key?: string;
  label: string | ((item: T) => string);
  tooltip?: string | ((item: T) => string | undefined) | null;
  icon?: ActionIconType | ((item: T) => ActionIconType);
  iconWeight?: IconWeight;
  colorPalette?: string | ((item: T) => string | undefined);
  variant?: "solid" | "subtle" | "outline" | "ghost";
  href?: string | ((item: T, rowId: string) => string | undefined | null);
  target?: "_blank" | "_self" | "_parent" | "_top";
  rel?: string;
  onClick?: (item: T, rowId: string) => void | Promise<void>;
  hidden?: boolean | ((item: T, rowId: string) => boolean);
  disabled?: boolean | ((item: T, rowId: string) => boolean);
  disabledMessage?:
    string | ((item: T, rowId: string) => string | undefined) | null;
  loading?: boolean | ((item: T, rowId: string) => boolean);
  showInRow?: boolean; // If true, render in spread action column (default: true)
  showInMenu?: boolean; // If true, render in sticky dropdown menu (default: true)
  sticky?: boolean; // If true, render as sticky action button pinned to the left of the menu trigger

  /**
   * Modal trigger configuration (e.g. `modal: { triggerComponent: <ConfirmationTrigger ... /> }`).
   */
  modal?:
    | DataViewModalActionConfig<T>
    | ((
        item: T,
        rowId: string,
      ) => DataViewModalActionConfig<T> | null | undefined);
};

export type DataViewItemActionsGenerator<T = Record<string, unknown>> =
  | DataViewDeclarativeItemAction<T>
  | ((item: T, index: number, rowId: string) => ReactNode);

export type DataViewItemActionsTriggerProps<T = Record<string, unknown>> =
  MenuRootProps & {
    item: T;
    rowId: string;
    itemActions?: DataViewItemActionsGenerator<T>[];
    contextedTrigger?: boolean;
  };

export type DataViewBatchActionParams<T = Record<string, unknown>> = {
  selectedItemIds: string[];
  selectedItems: T[];
};

export type DataViewBatchActionMutateParams<T = Record<string, unknown>> =
  DataViewBatchActionParams<T> & {
    clearSelectedItems: () => void;
  };

export type DataViewModalBatchActionConfig<T = Record<string, unknown>> = {
  triggerComponent:
    | ReactElement<{ children?: ReactNode }>
    | ((
        params: DataViewBatchActionMutateParams<T>,
      ) => ReactElement<{ children?: ReactNode }> | null | undefined);
};

export type DataViewDeclarativeBatchAction<T = Record<string, unknown>> = {
  key?: string;
  label: string | ((params: DataViewBatchActionParams<T>) => string);
  icon?:
    ActionIconType | ((params: DataViewBatchActionParams<T>) => ActionIconType);
  colorPalette?:
    string | ((params: DataViewBatchActionParams<T>) => string | undefined);
  variant?: "solid" | "subtle" | "outline" | "ghost";
  onClick?: (
    params: DataViewBatchActionMutateParams<T>,
  ) => void | Promise<void>;
  hidden?: (params: DataViewBatchActionParams<T>) => boolean;
  disabled?: (params: DataViewBatchActionParams<T>) => boolean;
  loading?: (params: DataViewBatchActionParams<T>) => boolean;

  /**
   * Modal trigger configuration (e.g. `modal: { triggerComponent: <ConfirmationTrigger ... /> }`).
   */
  modal?:
    | DataViewModalBatchActionConfig<T>
    | ((
        params: DataViewBatchActionMutateParams<T>,
      ) => DataViewModalBatchActionConfig<T> | null | undefined);
};

export type RenderActionButtonParams<T = Record<string, unknown>> = {
  action: DataViewDeclarativeItemAction<T>;
  item: T;
  rowId: string;
  resolvedLabel: string;
  resolvedIcon: ActionIconType | undefined;
  resolvedColorPalette: string | undefined;
  resolvedHref: string | undefined;
  iconNode: ReactNode;
  isDisabled: boolean;
  isLoading: boolean;
  triggerElement: ReactElement<{ children?: ReactNode }> | null;
};

export type DataViewBatchActionsGenerator<T = Record<string, unknown>> =
  | DataViewDeclarativeBatchAction<T>
  | ((params: DataViewBatchActionMutateParams<T>) => ReactNode);

export type DataViewBatchActionsTriggerProps<T = Record<string, unknown>> =
  MenuRootProps & {
    selectedItemIds: string[];
    selectedItems: T[];
    clearSelectedItems: () => void;
    batchActions?: DataViewBatchActionsGenerator<T>[];
    isAllItemsSelected: boolean;
    selectAllItems: (isChecked: boolean) => void;
    menuRootProps?: Omit<MenuRootProps, "children">;
    triggerActionBarMode?: boolean;
  };

export type DataViewBatchActionBarProps<T = Record<string, unknown>> = Omit<
  ActionBarRootProps,
  "children"
> & {
  selectedItemIds: string[];
  selectedItems: T[];
  clearSelectedItems: () => void;
  batchActions?: DataViewBatchActionsGenerator<T>[];
};

export type DataViewFooterProps = Omit<StackProps, "page"> & {
  currentDataLength?: number;
  totalData?: number;
  pageSize: number;
  setPageSize?: (pageSize: number) => void;
  page: number;
  setPage?: (page: number) => void;
  totalPage?: number;
  hasNextPage?: boolean;
  prevButtonProps?: Partial<IconButtonProps>;
  nextButtonProps?: Partial<IconButtonProps>;
};

export type DataViewPageSizeProps = SelectProps & {
  pageSize: number;
  setPageSize?: (pageSize: number) => void;
  options?: number[];
  page?: number;
  setPage?: (page: number) => void;
};

export type DataViewPaginationProps = Partial<IconButtonProps> & {
  page: number;
  setPage?: (page: number) => void;
  totalPage?: number;
  hasNextPage?: boolean;
  prevButtonProps?: Partial<IconButtonProps>;
  nextButtonProps?: Partial<IconButtonProps>;
};

export type DataListFilterProps<T = Record<string, unknown>> = SelectProps & {
  filterKey: string;
  label?: string;
  onFilterChange?: (key: string, value: unknown) => void;
  filterOption?: (item: T) => boolean;
};
