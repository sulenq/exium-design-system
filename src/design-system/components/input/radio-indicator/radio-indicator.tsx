// src/design-system/components/input/radio-indicator/radio-indicator.tsx

import type { RadioIndicatorProps } from "@/design-system/components/input/radio-indicator/radio-indicator.type";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { tintLight } from "@/shared/utils/style/color";
import { Circle } from "@chakra-ui/react";
import { forwardRef } from "react";

export const RadioIndicator = forwardRef<HTMLDivElement, RadioIndicatorProps>(
  function RadioIndicator(props, ref) {
    // Props
    const { checked = false, size = "18px", ...restProps } = props;

    // Stores
    const colorPalette = useThemeStore((s) => s.theme.colorPalette);

    return (
      <Circle
        ref={ref}
        size={size}
        pos={"relative"}
        borderWidth={checked ? "0px" : "1.5px"}
        borderColor={checked ? "transparent" : "border.emphasized"}
        bg={
          checked
            ? `linear-gradient(135deg, ${tintLight(`{colors.${colorPalette}.solid}`, 20)}, {colors.${colorPalette}.solid})`
            : "bg.body"
        }
        transition={"all 0.15s {easings.standard}"}
        flexShrink={0}
        {...restProps}
      >
        <Circle
          bg={"bg.body"}
          size={checked ? "8px" : "full"}
          transition={"all 0.15s {easings.standard}"}
        />
      </Circle>
    );
  },
);
