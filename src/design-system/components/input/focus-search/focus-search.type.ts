// src/design-system/components/input/focus-search/focus-search.type.ts

import type {
  SearchIndex,
  SearchIndexItem,
} from "@/design-system/types/search.type";
import type { StackProps } from "@chakra-ui/react";
import type { ReactNode } from "react";

export type FocusSearchTriggerProps<T> = {
  children: ReactNode;
  modalKey: string;
  queryKey: string;
  searchIndex: SearchIndex<T>;
  hasPermission?: (permission?: string) => boolean;
  onResultSelect?: (result: SearchIndexItem<T>) => void;
  /** Enables global Ctrl/Cmd + K shortcut to toggle the search modal. */
  enableShortcut?: boolean;
};

export type FocusSearchResultItemProps = StackProps & {
  result: SearchIndexItem;
  onResultSelect?: (result: SearchIndexItem) => void;
  idx: number;
  selectedIdx: number;
  setSelectedIdx: (idx: number) => void;
};

export type FocusTriggerContextValue = {
  modalKey: string;
  queryKey: string;
  searchIndex: SearchIndex;
  hasPermission?: (permission?: string) => boolean;
  onResultSelect?: (result: SearchIndexItem) => void;
};
