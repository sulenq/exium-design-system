// src/features/shared/components/stat-card.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Center } from "@/design-system/components/layout/center/center";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import type { StatCardProps } from "@/features/shared/types/stat-card.type";

/**
 * Standout borderless KPI card: crisp label + optional tinted icon badge,
 * oversized tabular-nums hero value, and subtle helper text.
 */
export const StatCard = (props: StatCardProps) => {
  // Props
  const {
    label,
    value,
    helper,
    icon,
    colorPalette = "neutral",
    ...restProps
  } = props;

  // Stores
  const radii = useThemeRadii();

  return (
    <VStack
      justify={"space-between"}
      gap={3}
      p={4}
      rounded={radii.container}
      bg={"bg.body"}
      w={"full"}
      h={"full"}
      transition={"background-color 150ms ease"}
      {...restProps}
    >
      <HStack justify={"space-between"} align={"center"} gap={2} w={"full"}>
        <P fontWeight={"medium"} color={"fg.muted"} lineClamp={1}>
          {label}
        </P>

        {icon && (
          <Center
            boxSize={8}
            rounded={radii.component}
            bg={`${colorPalette}.subtle`}
            color={`${colorPalette}.fg`}
            flexShrink={0}
          >
            <AppIcon icon={icon} size={"sm"} weight={"duotone"} />
          </Center>
        )}
      </HStack>

      <VStack gap={1} w={"full"} mt={"auto"}>
        <Heading
          size={"2xl"}
          fontSize={"2xl"}
          fontWeight={"medium"}
          letterSpacing={"tight"}
          fontVariantNumeric={"tabular-nums"}
          lineHeight={1.05}
        >
          {value}
        </Heading>

        {helper && (
          <P fontSize={"sm"} color={"fg.subtle"} lineClamp={1}>
            {helper}
          </P>
        )}
      </VStack>
    </VStack>
  );
};
