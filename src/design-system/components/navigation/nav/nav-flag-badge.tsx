// src/design-system/components/navigation/nav/nav-flag-badge.tsx

import { useThemeStore } from "@/design-system/stores/theme-store";
import type { NavItemFlag } from "@/shared/types/nav.type";
import { Span } from "@chakra-ui/react";

export const NavFlagBadge = (props: { flag?: NavItemFlag }) => {
  // Props
  const { flag } = props;

  // Stores
  const themeColorPalette = useThemeStore((s) => s.theme.colorPalette);

  if (!flag) return null;

  // Derived Values
  const resolvedColorPalette =
    flag.colorPalette === "themeColorPalette"
      ? themeColorPalette
      : (flag.colorPalette ?? "neutral");

  return (
    <Span
      pos={"absolute"}
      top={0}
      left={0}
      zIndex={2}
      pointerEvents={"none"}
      px={1}
      py={"1px"}
      rounded={"sm"}
      bg={`${resolvedColorPalette}.subtle`}
      color={`${resolvedColorPalette}.fg`}
      fontSize={"9px"}
      fontWeight={"semibold"}
      lineHeight={1}
      letterSpacing={"0.02em"}
      whiteSpace={"nowrap"}
    >
      {flag.label}
    </Span>
  );
};
