// src/design-system/components/navigation/h-navs/h-navs.leaf.tsx

import { Box } from "@/design-system/components/layout/box/box";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import {
  ACTIVE_ICON_WEIGHT,
  ACTIVE_NAV_VARIANT,
  ICON_WEIGHT,
} from "@/design-system/components/navigation/h-navs/h-navs.constants";
import { useHNavsContext } from "@/design-system/components/navigation/h-navs/h-navs.context";
import type { HNavModeProps } from "@/design-system/components/navigation/h-navs/h-navs.type";
import { NavFlagBadge } from "@/design-system/components/navigation/nav/nav-flag-badge";
import { NavStackedIcon } from "@/design-system/components/navigation/nav/nav-stacked-icon";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import { SNACKBAR_ITEM_HEIGHT } from "@/design-system/components/navigation/snackbar/snackbar";
import { P } from "@/design-system/components/typography/p/p";
import { useShowSnackbarLabels } from "@/design-system/stores/layout-store";
import { useThemeStore } from "@/design-system/stores/theme-store";

export const HNavLeaf = (props: HNavModeProps) => {
  // Props
  const { node, nav, label, isActive } = props;

  // Contexts
  const { onNavClick } = useHNavsContext();

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const showLabels = useShowSnackbarLabels();

  // Derived Values
  const isDisabled = Boolean(nav.disabled);

  return (
    <Box
      pos={"relative"}
      display={"flex"}
      flex={1}
      minW={showLabels ? "68px" : "48px"}
      maxW={"110px"}
      flexShrink={0}
    >
      <NavFlagBadge flag={nav.flag} />

      <NavButton
        aria-label={label}
        variant={isActive ? ACTIVE_NAV_VARIANT : "ghost"}
        size={"sm"}
        h={SNACKBAR_ITEM_HEIGHT}
        p={2}
        w={"full"}
        justifyContent={"center"}
        disabled={isDisabled}
        onClick={isDisabled ? undefined : () => onNavClick?.(node.key)}
      >
        <VStack gap={1} align={"center"} justify={"center"} w={"full"} minW={0}>
          {nav.icon && (
            <NavStackedIcon
              icon={nav.icon}
              active={isActive}
              weight={isActive ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
              color={isActive ? `${colorPalette}.fg` : "fg.muted"}
            />
          )}

          {showLabels && (
            <P
              lineClamp={1}
              fontSize={"2xs"}
              fontWeight={isActive ? "semibold" : "medium"}
              color={isActive ? `${colorPalette}.fg` : "fg.muted"}
              textAlign={"center"}
              lineHeight={"normal"}
              pb={"1px"}
              w={"full"}
              maxW={"full"}
            >
              {label}
            </P>
          )}
        </VStack>
      </NavButton>
    </Box>
  );
};
