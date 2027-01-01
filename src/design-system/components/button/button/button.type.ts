// src/design-system/components/button/button/button.type.ts

import type { TooltipProps } from "@/design-system/components/overlay/tooltip/tooltip.type";
import type {
  ButtonProps as ChakraButtonProps,
  IconButtonProps as ChakraIconButtonProps,
} from "@chakra-ui/react";
import type { ReactNode } from "react";

export type ButtonProps = Omit<ChakraButtonProps, "variant"> & {
  primary?: boolean;
  variant?:
    | ChakraButtonProps["variant"]
    | "frosted"
    | "glass"
    | "blend"
    | "filledIcon"
    | "link"
    | (string & {});
  lineClamp?: ChakraButtonProps["lineClamp"];
  clicky?: boolean;
  bouncy?: boolean;
  tooltip?: ReactNode;
  tooltipProps?: Omit<TooltipProps, "children" | "content">;
};

export type IconButtonProps = ChakraIconButtonProps &
  ButtonProps & {
    primary?: boolean;
  };

export type ColorModeToggleButtonProps = IconButtonProps;
