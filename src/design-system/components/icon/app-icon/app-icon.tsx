// src/design-system/components/icon/app-icon/app-icon.tsx

import type { AppIconProps } from "@/design-system/components/icon/app-icon/app-icon.type";
import { Icon } from "@/design-system/components/icon/icon/icon";
import { QuestionIcon } from "@phosphor-icons/react";

export const AppIcon = (props: AppIconProps) => {
  // Props
  const {
    icon = QuestionIcon,
    size = "md",
    boxSize,
    weight = "light",
    ...restProps
  } = props;

  // Constants
  const sizes = {
    xs: 3.5,
    sm: 4,
    md: 5,
    lg: 6,
    xl: 7,
    "2xl": 7,
    "3xl": 8,
    "4xl": 9,
    "5xl": 10,
  };

  // Derived Values
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComponent = icon as any;

  return (
    <Icon
      boxSize={boxSize ?? sizes[size as keyof typeof sizes]}
      strokeWidth={1.5}
      {...restProps}
    >
      <IconComponent {...(weight ? { weight } : {})} />
    </Icon>
  );
};
