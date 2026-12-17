// src/features/design-system-docs/components/component-playground-container.tsx

import { Box } from "@/design-system/components/layout/box/box";
import { useThemeStore } from "@/design-system/stores/theme-store";
import type { ComponentPlaygroundContainerProps } from "@/features/design-system-docs/types/ds-docs-spec.type";

export const ComponentPlaygroundContainer = (
  props: ComponentPlaygroundContainerProps,
) => {
  // Props
  const { children, minH = "220px" } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  return (
    <Box
      p={4}
      rounded={radii.container}
      border={"1px solid"}
      borderColor={"border.subtle"}
      bg={"bg.body"}
      minH={minH}
      display={"flex"}
      alignItems={"center"}
      justifyContent={"center"}
      w={"full"}
    >
      {children}
    </Box>
  );
};
