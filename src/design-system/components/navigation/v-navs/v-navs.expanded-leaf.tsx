// src/design-system/components/navigation/v-navs/v-navs.expanded-leaf.tsx

import { Box } from "@/design-system/components/layout/box/box";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import {
  ACTIVE_ICON_WEIGHT,
  ACTIVE_NAV_VARIANT,
  ICON_WEIGHT,
} from "@/design-system/components/navigation/v-navs/v-navs.constants";
import { useVNavsContext } from "@/design-system/components/navigation/v-navs/v-navs.context";
import { NavIcon } from "@/design-system/components/navigation/v-navs/v-navs.icon";
import type { VNavModeProps } from "@/design-system/components/navigation/v-navs/v-navs.type";
import { P } from "@/design-system/components/typography/p/p";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { useThemeStore } from "@/design-system/stores/theme-store";

export const VNavExpandedLeaf = (props: VNavModeProps) => {
  // Props
  const { node, nav, navTitle, isActive, isSubNav, resolvedNavNodeProps } =
    props;

  // Contexts
  const { showChildrenNodeIcon, onNavClick } = useVNavsContext();

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);

  // Hooks
  const isSmallViewport = useIsSmallViewport();

  return (
    <Box pos={"relative"} w={"full"}>
      <NavButton
        aria-label={navTitle}
        variant={isActive ? ACTIVE_NAV_VARIANT : "ghost"}
        w={"full"}
        h={"40px"}
        tooltip={navTitle}
        tooltipProps={{
          positioning: {
            placement: "right",
          },
        }}
        rounded={isSmallViewport ? 0 : radii.component}
        color={isActive ? `${colorPalette}.fg` : undefined}
        _hover={{
          bg: "bg.muted",
          ...resolvedNavNodeProps._hover,
        }}
        {...resolvedNavNodeProps}
        onClick={() => onNavClick?.(node.key)}
      >
        {(!isSubNav || showChildrenNodeIcon) && (
          <NavIcon
            nav={nav}
            weight={isActive ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
            color={isActive ? `${colorPalette}.fg` : "fg.muted"}
          />
        )}

        <P
          fontWeight={"medium"}
          color={isActive ? `${colorPalette}.fg` : undefined}
          lineClamp={1}
          noTooltip={true}
        >
          {navTitle}
        </P>
      </NavButton>
    </Box>
  );
};
