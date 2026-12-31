// src/design-system/components/overlay/hooks/types/context-panel-disclosure.type.ts

export type UseContextPanelDisclosureOptions = {
  /** URL key prefix owning this panel (e.g. `"employee"` → `?panel=employee.EMP-001`). */
  panelKey: string;
  /** Optional search params to remove when opening or closing the panel. */
  clearSearchKeys?: string[];
};

export type UseContextPanelDisclosureReturn = {
  panelKey: string;
  /** Raw `?panel` value when it matches `panelKey` or a nested descendant. */
  activeKey: string | undefined;
  /** Dot-separated segments after `panelKey` (e.g. `["EMP-001", "profile"]`). */
  segments: string[];
  /** True when `?panel` matches `panelKey` or any nested descendant. */
  isOpen: boolean;
  /** Opens root panel: pushes when closed, replaces when already open. */
  open: (subKey?: string) => void;
  /** Pushes a deeper nested segment under the current active key. */
  push: (subKey: string) => void;
  /** Replaces the current leaf segment (NavModal-style sibling switch). */
  replaceSibling: (subKey: string) => void;
  /** Goes back one segment level, or closes when at the root. */
  back: () => void;
  /** Closes the entire panel by removing the `?panel` search param. */
  close: () => void;
  /** Toggles the root panel open/closed. */
  toggle: (subKey?: string) => void;
  /** Checks whether `checkKey` matches or is an ancestor of the active panel key. */
  isKeyOpen: (checkKey: string) => boolean;
};
