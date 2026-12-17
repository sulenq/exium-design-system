// src/design-system/components/input/radio-input/radio-input.tsx

import type { RadioInputProps } from "@/design-system/components/input/radio-input/radio-input.type";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { useThemeStore } from "@/design-system/stores/theme-store";
import {
  RadioGroup as ChakraRadioGroup,
  useFieldContext,
  useFieldsetContext,
} from "@chakra-ui/react";
import * as React from "react";

export const RadioInput = React.forwardRef<HTMLInputElement, RadioInputProps>(
  function RadioInput(props, ref) {
    // Props
    const { options, itemProps, itemControlProps, ...restProps } = props;

    // Contexts
    const fieldContext = useFieldContext();
    const fieldsetContext = useFieldsetContext();

    // Stores
    const colorPalette = useThemeStore((s) => s.theme.colorPalette);

    // Derived Values
    const isDisabled = Boolean(
      restProps.disabled || fieldContext?.disabled || fieldsetContext?.disabled,
    );

    return (
      <ChakraRadioGroup.Root
        ref={ref}
        colorPalette={colorPalette}
        {...restProps}
        disabled={isDisabled}
      >
        <HStack wrap={"wrap"} gap={8}>
          {options.map((option) => (
            <ChakraRadioGroup.Item
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              cursor={isDisabled || option.disabled ? "not-allowed" : "pointer"}
              opacity={isDisabled || option.disabled ? 0.5 : undefined}
              {...itemProps}
            >
              <ChakraRadioGroup.ItemHiddenInput />

              <ChakraRadioGroup.ItemIndicator {...itemControlProps} />

              <ChakraRadioGroup.ItemText>
                {option.label}
              </ChakraRadioGroup.ItemText>
            </ChakraRadioGroup.Item>
          ))}
        </HStack>
      </ChakraRadioGroup.Root>
    );
  },
);
