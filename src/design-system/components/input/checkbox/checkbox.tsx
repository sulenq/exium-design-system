// src/design-system/components/input/checkbox/checkbox.tsx

import type {
  CheckboxContextValue,
  CheckboxControlProps,
  CheckboxProps,
  CheckboxRootProps,
} from "@/design-system/components/input/checkbox/checkbox.type";
import { useThemeStore } from "@/design-system/stores/theme-store";
import {
  Checkbox as ChakraCheckbox,
  useFieldContext,
  useFieldsetContext,
} from "@chakra-ui/react";
import { createContext, useContext } from "react";

const CheckboxContext = createContext<CheckboxContextValue>({
  isSubtleVariant: true,
});

export const CheckboxRoot = (props: CheckboxRootProps) => {
  // Props
  const { children, variant = "subtle", ...restProps } = props;

  // Contexts
  const fieldContext = useFieldContext();
  const fieldsetContext = useFieldsetContext();

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // Derived Values
  const isSubtleVariant = variant === "subtle";
  const isDisabled = Boolean(
    restProps.disabled || fieldContext?.disabled || fieldsetContext?.disabled,
  );

  return (
    <CheckboxContext.Provider value={{ isSubtleVariant }}>
      <ChakraCheckbox.Root
        colorPalette={colorPalette}
        variant={variant}
        _disabled={{ opacity: 0.5, cursor: "not-allowed" }}
        {...restProps}
        disabled={isDisabled}
      >
        <ChakraCheckbox.HiddenInput />
        {children}
      </ChakraCheckbox.Root>
    </CheckboxContext.Provider>
  );
};

export const CheckboxControl = (props: CheckboxControlProps) => {
  // Contexts
  const { isSubtleVariant } = useContext(CheckboxContext);

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  return (
    <ChakraCheckbox.Control
      cursor={"pointer"}
      _disabled={{ cursor: "not-allowed", opacity: 0.5 }}
      bg={isSubtleVariant ? "bg.muted" : undefined}
      _checked={
        isSubtleVariant
          ? {
              bg: `${colorPalette}.solid`,
            }
          : undefined
      }
      {...props}
    />
  );
};

const CheckboxBase = (props: CheckboxProps) => {
  // Props
  const { children, controlProps, ...restProps } = props;

  return (
    <CheckboxRoot {...restProps}>
      <CheckboxControl {...controlProps} />
      {children}
    </CheckboxRoot>
  );
};

export const Checkbox = Object.assign(CheckboxBase, {
  Root: CheckboxRoot,
  Control: CheckboxControl,
});
