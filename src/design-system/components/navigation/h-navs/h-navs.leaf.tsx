// src/design-system/components/navigation/h-navs/h-navs.leaf.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import {
  ACTIVE_ICON_WEIGHT,
  ICON_WEIGHT,
} from "@/design-system/components/navigation/h-navs/h-navs.constants";
import { useHNavsContext } from "@/design-system/components/navigation/h-navs/h-navs.context";
import type { HNavModeProps } from "@/design-system/components/navigation/h-navs/h-navs.type";
import { NavButton } from "@/design-system/components/navigation/nav/nav.button";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";

export const HNavLeaf = (props: HNavModeProps) => {
  // Props
  const { node, nav, label, isActive } = props;

  // Contexts
  const { onNavClick } = useHNavsContext();

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  return (
    <NavButton
      colorPalette={isActive ? colorPalette : undefined}
      bg={isActive ? "bg.subtle" : undefined}
      size={"sm"}
      h={"auto"}
      p={2}
      flex={1}
      minW={"68px"}
      maxW={"110px"}
      flexShrink={0}
      justifyContent={"center"}
      onClick={() => onNavClick?.(node.key)}
    >
      <VStack
        gap={1}
        align={"center"}
        justify={"center"}
        w={"full"}
        minW={0}
      >
        {nav.icon && (
          <AppIcon
            icon={nav.icon}
            weight={isActive ? ACTIVE_ICON_WEIGHT : ICON_WEIGHT}
            color={isActive ? `${colorPalette}.fg` : "fg.muted"}
          />
        )}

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
      </VStack>
    </NavButton>
  );
};

