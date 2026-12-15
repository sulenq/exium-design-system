// src/design-system/components/input/currency-select/currency-select.type.ts

import type {
  FocusSelectInputProps,
  FocusSelectOption,
} from "@/design-system/components/input/focus-select/focus-select.type";

export type CurrencyInfo = {
  code: string;
  name: string;
  symbol: string;
};

export type CurrencySelectProps = Omit<FocusSelectInputProps, "options"> & {
  options?: FocusSelectOption[];
};

