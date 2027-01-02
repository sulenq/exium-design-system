// src/design-system/components/input/segment-group/segment-group-input.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { SegmentGroup } from "@/design-system/components/input/segment-group/segment-group";
import type { SegmentGroupInputProps } from "@/design-system/components/input/segment-group/segmented-control.type";
import { Box } from "@/design-system/components/layout/box/box";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { tintLight } from "@/shared/utils/style/color";
import * as React from "react";

export const SegmentGroupInput = React.forwardRef<
  HTMLInputElement,
  SegmentGroupInputProps
>(function SegmentGroupInput(props, ref) {
  // Props
  const {
    options,
    itemProps,
    flexItem,
    variant = "default",
    ...restProps
  } = props;

  // States
  const radii = useThemeStore((s) => s.theme.radii);

  // Derived Values — forward font props directly to ItemText (<P>) so global
  // element defaults do not override font styles passed via itemProps.
  const {
    fontSize,
    fontWeight,
    fontFamily,
    fontStyle,
    letterSpacing,
    lineHeight,
    textTransform,
    textDecoration,
    ...restItemProps
  } = itemProps ?? {};

  const itemTextFontProps = {
    ...(fontSize !== undefined && { fontSize }),
    ...(fontWeight !== undefined && { fontWeight }),
    ...(fontFamily !== undefined && { fontFamily }),
    ...(fontStyle !== undefined && { fontStyle }),
    ...(letterSpacing !== undefined && { letterSpacing }),
    ...(lineHeight !== undefined && { lineHeight }),
    ...(textTransform !== undefined && { textTransform }),
    ...(textDecoration !== undefined && { textDecoration }),
  };

  const isThemed = variant === "theme";
  const activeIndicatorColor = isThemed ? "colorPalette.contrast" : "fg";

  const segmentRoot = (
    <SegmentGroup.Root
      ref={ref}
      bg={
        variant === "glass" || variant === "plain" ? "transparent" : undefined
      }
      {...restProps}
    >
      <SegmentGroup.Indicator
        bg={
          isThemed
            ? `radial-gradient(ellipse at 50% 100%, ${tintLight("{colors.colorPalette.solid}", 15)}, {colors.colorPalette.solid} 75%)`
            : "bg.body"
        }
        border={isThemed ? "none" : "1px solid"}
      />

      {options.map((option) => (
        <SegmentGroup.Item
          key={option.value}
          value={option.value}
          flex={
            option.flex !== undefined ? option.flex : flexItem ? 1 : undefined
          }
          disabled={option.disabled}
          _checked={{ color: option.activeColor ?? activeIndicatorColor }}
          {...restItemProps}
        >
          <SegmentGroup.ItemHiddenInput />

          {option.leftIcon && (
            <AppIcon icon={option.leftIcon} w={"20px"} h={"20px"} />
          )}

          {option.label && (
            <SegmentGroup.ItemText {...itemTextFontProps}>
              {option.label}
            </SegmentGroup.ItemText>
          )}

          {option.rightIcon && (
            <AppIcon icon={option.rightIcon} w={"20px"} h={"20px"} />
          )}
        </SegmentGroup.Item>
      ))}
    </SegmentGroup.Root>
  );

  if (variant === "glass") {
    return (
      <Box layerStyle={"glass"} p={1} rounded={radii.container}>
        {segmentRoot}
      </Box>
    );
  }

  return segmentRoot;
});
