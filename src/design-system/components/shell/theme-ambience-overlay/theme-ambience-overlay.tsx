// src/design-system/components/shell/theme-ambience-overlay/theme-ambience-overlay.tsx

import { Box } from "@/design-system/components/layout/box/box";
import { useColorMode } from "@/design-system/hooks";
import {
  useThemeAmbience,
  useThemeColorPalette,
} from "@/design-system/stores/theme-store";

export const ThemeAmbienceOverlay = () => {
  // Stores
  const ambienceColor = useThemeAmbience();
  const colorPalette = useThemeColorPalette();
  const { colorMode } = useColorMode();

  return (
    <Box
      w={"full"}
      h={"500px"}
      pointerEvents={"none"}
      opacity={ambienceColor ? (colorMode === "light" ? 0.06 : 0.03) : 0}
      bgGradient={"to-t"}
      gradientFrom={`${colorPalette}.solid`}
      gradientTo={"transparent 90%"}
      transition={"opacity 600ms ease"}
      pos={"fixed"}
      bottom={0}
      left={0}
      zIndex={0}
    />
  );
};
