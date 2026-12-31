// src/design-system/components/navigation/v-navs/v-navs.rail-leaf.tsx

import { Box } from "@/design-system/components/layout/box/box";
import { NavFlagBadge } from "@/design-system/components/navigation/nav/nav-flag-badge";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import {
  ACTIVE_ICON_WEIGHT,
  ACTIVE_NAV_VARIANT,
  ICON_WEIGHT,
} from "@/design-system/components/navigation/v-navs/v-navs.constants";
import { useVNavsContext } from "@/design-system/components/navigation/v-navs/v-navs.context";
import { NavIcon } from "@/design-system/components/navigation/v-navs/v-navs.icon";
import type { VNavModeProps } from "@/design-system/components/navigation/v-navs/v-navs.type";
import { useThemeStore } from "@/design-system/stores/theme-store";

export const VNavRailLeaf = (props: VNavModeProps) => {
  // Props
  const { node, nav, navTitle, isActive, resolvedNavNodeProps } = props;

  // Contexts
  const { onNavClick } = useVNavsContext();

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // Derived Values
  const isDisabled = Boolean(nav.disabled || resolvedNavNodeProps.disabled);
  const tooltipLabel =
    isDisabled && nav.flag ? `${navTitle} (${nav.flag.label})` : navTitle;

  return (
    <Box pos={"relative"} w={"40px"}>
      <NavFlagBadge flag={nav.flag} />

      <NavButton
        aria-label={navTitle}
        variant={isActive ? ACTIVE_NAV_VARIANT : "ghost"}
        justifyContent={"center"}
        w={"40px"}
        maxW={"40px"}
        tooltip={tooltipLabel}
        tooltipProps={{
          positioning: {
            placement: "right",
          },
          openDelay: 0,
        }}
        color={isActive ? `${colorPalette}.fg` : undefined}
        _hover={
          isDisabled
            ? undefined
            : {
                bg: "bg.muted",
                ...resolvedNavNodeProps._hover,
              }
        }
        {...resolvedNavNodeProps}
        disabled={isDisabled}
        onClick={isDisabled ? undefined : () => onNavClick?.(node.key)}
      >
        <NavIcon
          expanded={false}
          nav={nav}
          weight={isActive ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
          color={isActive ? `${colorPalette}.fg` : "fg.muted"}
        />
      </NavButton>
    </Box>
  );
};
