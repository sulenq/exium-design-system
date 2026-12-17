// src/design-system/components/input/pin-input/pin-input.tsx

import type { PinInputProps } from "@/design-system/components/input/pin-input/pin-input.type";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { PinInput as ChakraPinInput } from "@chakra-ui/react";
import * as React from "react";

export const PinInput = React.forwardRef<HTMLInputElement, PinInputProps>(
  function PinInput(props, ref) {
    // Props
    const {
      count = 4,
      attached = false,
      mask = false,
      otp = !mask,
      fluid = false,
      inputHeight,
      inputProps,
      ...restProps
    } = props;

    // Stores
    const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);

    return (
      <ChakraPinInput.Root
        colorPalette={colorPalette}
        count={count}
        attached={attached}
        mask={mask}
        otp={otp}
        w={fluid ? "full" : "fit"}
        justifyContent={"center"}
        {...restProps}
      >
        <ChakraPinInput.HiddenInput ref={ref} />

        <ChakraPinInput.Control
          gap={attached ? 0 : 2}
          w={fluid ? "full" : undefined}
          display={"flex"}
          justifyContent={"center"}
          alignItems={"center"}
        >
          {Array.from({ length: count }).map((_, index) => (
            <ChakraPinInput.Input
              key={index}
              index={index}
              flex={fluid ? 1 : undefined}
              w={fluid ? 0 : undefined}
              h={inputHeight}
              minW={fluid ? 0 : undefined}
              maxW={fluid ? "64px" : undefined}
              textAlign={"center"}
              rounded={attached ? undefined : radii.component}
              pb={"2px"}
              fontSize={inputProps?.fontSize ?? (inputHeight ? "2xl" : "md")}
              _first={
                attached
                  ? { borderStartRadius: radii.component }
                  : undefined
              }
              _last={
                attached
                  ? { borderEndRadius: radii.component }
                  : undefined
              }
              {...inputProps}
            />
          ))}
        </ChakraPinInput.Control>
      </ChakraPinInput.Root>
    );
  },
);
