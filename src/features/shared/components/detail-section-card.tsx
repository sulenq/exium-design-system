// src/features/shared/components/detail-section-card.tsx

import { ClipboardButton } from "@/design-system/components/data-display/clipboard/clipboard-button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import type { DetailSectionCardProps } from "@/features/shared/types/detail-section-card.type";
import { Fragment } from "react";

export const DetailSectionCard = (props: DetailSectionCardProps) => {
  // Props
  const { title, icon, fields, bg = "bg.subtle" } = props;

  // Stores
  const radii = useThemeRadii();

  return (
    <Container.Root rounded={radii.container} bg={bg} overflow={"clip"}>
      <Container.Header gap={2} align={"center"}>
        <AppIcon icon={icon} />

        <P fontWeight={"medium"}>{title}</P>
      </Container.Header>

      <Separator />

      <Container.Body p={0} bg={"transparent"} rounded={0}>
        {fields.map((field, idx) => (
          <Fragment key={field.label}>
            {idx > 0 && <Separator />}

            <HStack
              justify={"space-between"}
              align={"center"}
              gap={3}
              px={4}
              py={3}
              w={"full"}
            >
              <VStack flex={1} minW={0} gap={1}>
                <P fontSize={"sm"} color={"fg.subtle"}>
                  {field.label}
                </P>

                <P
                  fontFamily={field.mono ? "mono" : undefined}
                  wordBreak={"break-word"}
                >
                  {field.value}
                </P>
              </VStack>

              {field.copyable && (
                <ClipboardButton
                  value={field.value}
                  flexShrink={0}
                  aria-label={`Salin ${field.label}`}
                />
              )}
            </HStack>
          </Fragment>
        ))}
      </Container.Body>
    </Container.Root>
  );
};
