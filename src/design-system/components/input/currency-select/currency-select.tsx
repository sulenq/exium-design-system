// src/design-system/components/input/currency-select/currency-select.tsx

import { WORLD_CURRENCY_OPTIONS } from "@/design-system/components/input/currency-select/currency-select.constants";
import type { CurrencySelectProps } from "@/design-system/components/input/currency-select/currency-select.type";
import { FocusSelectInput } from "@/design-system/components/input/focus-select/focus-select";

export const CurrencySelect = (props: CurrencySelectProps) => {
  // Props
  const {
    options = WORLD_CURRENCY_OPTIONS,
    modalKey = "currency-select",
    placeholder = "IDR — Indonesian Rupiah",
    ...restProps
  } = props;

  return (
    <FocusSelectInput
      modalKey={modalKey}
      options={options}
      placeholder={placeholder}
      {...restProps}
    />
  );
};

