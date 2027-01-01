// src/design-system/components/input/search-input/search-input.type.ts

import type { AppIconProps } from "@/design-system/components/icon/app-icon/app-icon.type";
import type { InputGroupProps } from "@/design-system/components/input/input-group/input-group.type";
import type { InputProps } from "@/design-system/components/input/input/input.type";
import type { TooltipProps } from "@/design-system/components/overlay/tooltip/tooltip.type";

export type SearchInputProps = Omit<InputProps, "floatingLabel"> & {
  queryKey?: string;
  value?: string;
  debounceMs?: number;
  onValueChange?: (value: string) => void;
  withTooltip?: boolean;
  tooltipProps?: Omit<TooltipProps, "children" | "content">;
  inputGroupProps?: Omit<InputGroupProps, "children">;
  appIconProps?: AppIconProps;
};
