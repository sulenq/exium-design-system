// src/design-system/components/input/segment-group/segment-group-input.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { SegmentGroup } from "@/design-system/components/input/segment-group/segment-group";
import type { SegmentGroupInputProps } from "@/design-system/components/input/segment-group/segmented-control.type";
import { P } from "@/design-system/components/typography/p/p";
import { tintLight } from "@/shared/utils/style/color";
import * as React from "react";

export const SegmentGroupInput = React.forwardRef<
  HTMLInputElement,
  SegmentGroupInputProps
>(function SegmentGroupInput(props, ref) {
  // Props
  const { options, itemProps, colorPalette, flexItem, ...restProps } = props;
  const activeIndicatorColor = colorPalette ? `${colorPalette}.contrast` : "fg";

  return (
    <SegmentGroup.Root ref={ref} {...restProps}>
      <SegmentGroup.Indicator
        bg={`radial-gradient(ellipse at 50% 100%, ${tintLight(`${colorPalette}.solid`, 15)}, {colors.${colorPalette}.solid} 75%)`}
      />

      {options.map((option) => (
        <SegmentGroup.Item
          key={option.value}
          value={option.value}
          flex={
            option.flex !== undefined ? option.flex : flexItem ? 1 : undefined
          }
          disabled={option.disabled}
          _checked={{ color: activeIndicatorColor }}
          {...itemProps}
        >
          <SegmentGroup.ItemHiddenInput />

          {option.leftIcon && (
            <AppIcon icon={option.leftIcon} w={"20px"} h={"20px"} />
          )}

          {option.label && (
            <SegmentGroup.ItemText>
              <P lineClamp={1} fontSize={"sm"}>
                {option.label}
              </P>
            </SegmentGroup.ItemText>
          )}

          {option.rightIcon && (
            <AppIcon icon={option.rightIcon} w={"20px"} h={"20px"} />
          )}
        </SegmentGroup.Item>
      ))}
    </SegmentGroup.Root>
  );
});
