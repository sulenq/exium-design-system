// src/design-system/components/navigation/v-navs/v-navs.expanded-leaf.tsx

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

  // Derived Values
  const isDisabled = Boolean(nav.disabled || resolvedNavNodeProps.disabled);
  const tooltipLabel =
    isDisabled && nav.flag ? `${navTitle} (${nav.flag.label})` : navTitle;

  return (
    <Box pos={"relative"} w={"full"}>
      <NavFlagBadge flag={nav.flag} />

      <NavButton
        aria-label={navTitle}
        variant={isActive ? ACTIVE_NAV_VARIANT : "ghost"}
        w={"full"}
        h={"40px"}
        tooltip={tooltipLabel}
        tooltipProps={{
          positioning: {
            placement: "right",
          },
        }}
        rounded={isSmallViewport ? 0 : radii.component}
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
