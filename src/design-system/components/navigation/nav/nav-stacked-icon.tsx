// src/design-system/components/navigation/nav/nav-stacked-icon.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Center } from "@/design-system/components/layout/center/center";
import type { NavStackedIconProps } from "@/design-system/components/navigation/nav/nav.type";

const BACK_ICON_COLOR = "fg.subtle/30";
const BACK_ICON_OPACITY = 1;
const BACK_ICON_TRANSFORM = "translate(1.5px, 1.5px)";
const FRONT_ICON_TRANSFORM = "translate(-1px, -1px)";

/**
 * Threads-style duplicated/stacked icon for active navigation states:
 * back layer filled in `BACK_ICON_COLOR`, front layer filled and slightly shifted up-left.
 */
export const NavStackedIcon = (props: NavStackedIconProps) => {
  // Props
  const { icon, active = false, color, weight, ...restProps } = props;

  if (!active) {
    return <AppIcon icon={icon} weight={weight} color={color} {...restProps} />;
  }

  return (
    <Center pos={"relative"} flexShrink={0} boxSize={"22px"}>
      <AppIcon
        icon={icon}
        weight={"fill"}
        color={BACK_ICON_COLOR}
        pos={"absolute"}
        transform={BACK_ICON_TRANSFORM}
        opacity={BACK_ICON_OPACITY}
        {...restProps}
      />

      <AppIcon
        icon={icon}
        weight={"fill"}
        color={color}
        pos={"relative"}
        transform={FRONT_ICON_TRANSFORM}
        {...restProps}
      />
    </Center>
  );
};
