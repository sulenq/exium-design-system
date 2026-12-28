// src/design-system/components/input/segment-group/segment-group.type.ts

import type { PProps } from "@/design-system/components/typography/p/p.type";
import type { SegmentGroup as ChakraSegmentGroup } from "@chakra-ui/react";
import type { ComponentPropsWithoutRef } from "react";

export type SegmentGroupRootProps = ChakraSegmentGroup.RootProps & {};

export type SegmentGroupIndicatorProps = ChakraSegmentGroup.IndicatorProps & {};

export type SegmentGroupItemProps = ChakraSegmentGroup.ItemProps & {};

export type SegmentGroupItemTextProps = PProps & {};

export type SegmentGroupItemHiddenInputProps = ComponentPropsWithoutRef<
  typeof ChakraSegmentGroup.ItemHiddenInput
>;
