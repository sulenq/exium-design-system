// src/design-system/components/input/check-indicator/check-indicator.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import type { CheckIndicatorProps } from "@/design-system/components/input/check-indicator/check-indicator.type";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { tintLight } from "@/shared/utils/style/color";
import { Circle } from "@chakra-ui/react";
import { CheckIcon } from "@phosphor-icons/react";
import { forwardRef } from "react";

export const CheckIndicator = forwardRef<HTMLDivElement, CheckIndicatorProps>(
  function CheckIndicator(props, ref) {
    // Props
    const { checked = false, size = "22px", ...restProps } = props;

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
            : "transparent"
        }
        color={checked ? `${colorPalette}.contrast` : "transparent"}
        transition={
          "background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease"
        }
        flexShrink={0}
        {...restProps}
      >
        <AppIcon icon={CheckIcon} size={"xs"} weight={"bold"} />
      </Circle>
    );
  },
);
