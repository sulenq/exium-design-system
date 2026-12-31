// src/design-system/components/navigation/nav/nav.type.ts

import type { ButtonProps } from "@/design-system/components/button/button/button.type";
import type { AppIconProps } from "@/design-system/components/icon/app-icon/app-icon.type";

export type NavButtonProps = ButtonProps;

export type NavStackedIconProps = AppIconProps & {
  active?: boolean;
};
