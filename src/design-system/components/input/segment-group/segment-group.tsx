// src/design-system/components/input/segment-group/segment-group.tsx

import type {
  SegmentGroupIndicatorProps,
  SegmentGroupItemHiddenInputProps,
  SegmentGroupItemProps,
  SegmentGroupItemTextProps,
  SegmentGroupRootProps,
} from "@/design-system/components/input/segment-group/segment-group.type";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { SegmentGroup as ChakraSegmentGroup } from "@chakra-ui/react";
import { forwardRef } from "react";

const SegmentGroupRoot = forwardRef<HTMLDivElement, SegmentGroupRootProps>(
  function SegmentGroupRoot(props, ref) {
    const colorPalette = useThemeStore((s) => s.theme.colorPalette);
    const radii = useThemeStore((s) => s.theme.radii);

    return (
      <ChakraSegmentGroup.Root
        ref={ref}
        colorPalette={colorPalette}
        overflow={"clip"}
        minW={0}
        rounded={radii.component}
        bg={"bg.subtle"}
        shadow={"none"}
        {...props}
      />
    );
  },
);

const SegmentGroupIndicator = forwardRef<
  HTMLDivElement,
  SegmentGroupIndicatorProps
>(function SegmentGroupIndicator(props, ref) {
  const radii = useThemeStore((s) => s.theme.radii);

  return (
    <ChakraSegmentGroup.Indicator
      ref={ref}
      border={"1px solid"}
      bg={"bg.muted"}
      borderColor={"border.subtle"}
      rounded={radii.component}
      {...props}
    />
  );
});

const SegmentGroupItem = forwardRef<HTMLLabelElement, SegmentGroupItemProps>(
  function SegmentGroupItem(props, ref) {
    return (
      <ChakraSegmentGroup.Item
        ref={ref}
        flex={1}
        minW={0}
        cursor={"pointer"}
        color={"fg.subtle"}
        _checked={{ color: "fg" }}
        {...props}
      />
    );
  },
);

const SegmentGroupItemText = forwardRef<
  HTMLParagraphElement,
  SegmentGroupItemTextProps
>(function SegmentGroupItemText(props, ref) {
  return (
    <P
      ref={ref}
      overflow={"clip"}
      minW={0}
      lineClamp={1}
      fontWeight={"medium"}
      {...props}
    />
  );
});

const SegmentGroupItemHiddenInput = forwardRef<
  HTMLInputElement,
  SegmentGroupItemHiddenInputProps
>(function SegmentGroupItemHiddenInput(props, ref) {
  return <ChakraSegmentGroup.ItemHiddenInput ref={ref} {...props} />;
});

export const SegmentGroup = {
  Root: SegmentGroupRoot,
  Indicator: SegmentGroupIndicator,
  Item: SegmentGroupItem,
  ItemText: SegmentGroupItemText,
  ItemHiddenInput: SegmentGroupItemHiddenInput,
};
