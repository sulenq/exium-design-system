// src/design-system/components/toast/toast/toast.icon.tsx

import { Circle } from "@/design-system/components/layout/box/box";
import type { ToastIconProps } from "@/design-system/components/toast/toast/toast.type";

export const ToastIcon = (props: ToastIconProps) => {
  // Props
  const { toast, icon, ...restProps } = props;
  const resolvedIcon = toast.icon ?? icon;

  if (!resolvedIcon) return null;

  return (
    <Circle
      data-toast-icon={toast.variant}
      w={"24px"}
      h={"24px"}
      rounded={"full"}
      p={1}
      {...restProps}
    >
      {resolvedIcon}
    </Circle>
  );
};
