// src/features/settings/pages/about/about.settings-page.tsx

"use client";

import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { APP_CONFIG } from "@/design-system/constants/_meta";

export function AboutSettingsPage() {
  return (
    <Container.Root gap={4} w={"full"}>
      <Container.Body p={4}>
        <VStack gap={4} w={"full"}>
          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <P fontWeight={"medium"}>{"Nama Aplikasi"}</P>
            <P color={"fg.subtle"}>{APP_CONFIG.title}</P>
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <P fontWeight={"medium"}>{"Versi"}</P>
            <P color={"fg.subtle"}>{`v${APP_CONFIG.version}`}</P>
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <P fontWeight={"medium"}>{"Status Sistem"}</P>
            <Badge colorPalette={"green"} variant={"subtle"}>
              {"Berjalan Normal"}
            </Badge>
          </HStack>
        </VStack>
      </Container.Body>
    </Container.Root>
  );
}
