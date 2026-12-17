// src/design-system/components/feedback/indicator/indicator.tsx

import type {
  CheckIndicatorProps,
  DotIndicatorProps,
  RadioIndicatorProps,
} from "@/design-system/components/feedback/indicator/indicator.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Circle } from "@/design-system/components/layout/box/box";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { CheckIcon } from "@phosphor-icons/react";

export const DotIndicator = (props: DotIndicatorProps) => {
  // Props
  const { checked = false, ...restProps } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  return (
    <Circle
      aspectRatio={1}
      w={"6px"}
      bg={checked ? `${colorPalette}.solid` : "border.muted"}
      {...restProps}
    />
  );
};

export const CheckIndicator = (props: CheckIndicatorProps) => {
  // Props
  const { checked = false, ...restProps } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  if (!checked) return null;

  return (
    <AppIcon
      icon={CheckIcon}
      boxSize={4}
      color={`${colorPalette}.solid`}
      {...restProps}
    />
  );
};

export const RadioIndicator = (props: RadioIndicatorProps) => {
  // Props
  const { checked = false, size = "md", ...restProps } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  const sizes = {
    xs: "12px",
    sm: "14px",
    md: "16px",
    lg: "18px",
    xl: "20px",
  };

  return (
    <Circle
      aspectRatio={1}
      w={sizes[size as keyof typeof sizes]}
      bg={checked ? `${colorPalette}.muted` : ""}
      border={checked ? "4px solid" : "1px solid"}
      borderColor={checked ? `${colorPalette}.solid` : "border.muted"}
      cursor={"pointer"}
      transition={"200ms"}
      {...restProps}
    />
  );
};
