// src/features/settings/pages/integration/api-webhook.settings-page.tsx

"use client";

import { Switch } from "@/design-system/components/input/switch/switch";
import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";
import { useState } from "react";

export function ApiWebhookSettingsPage() {
  // States
  const [autoSync, setAutoSync] = useState(true);

  return (
    <Container.Root gap={4} w={"full"}>
      <Container.Body p={4}>
        <VStack gap={4} w={"full"}>
          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>
                {t["settings.api_webhook.auto_sync_title"]()}
              </P>

              <P fontSize={"sm"} color={"fg.subtle"}>
                {t["settings.api_webhook.auto_sync_description"]()}
              </P>
            </VStack>

            <Switch
              checked={autoSync}
              onCheckedChange={(e) => setAutoSync(e.checked)}
            />
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>
                {t["settings.api_webhook.webhook_title"]()}
              </P>

              <P fontSize={"sm"} color={"fg.subtle"}>
                {t["settings.api_webhook.webhook_description"]()}
              </P>
            </VStack>

            <Badge colorPalette={"neutral"} variant={"subtle"}>
              {t["settings.api_webhook.webhook_status_unconfigured"]()}
            </Badge>
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>
                {t["settings.api_webhook.api_key_title"]()}
              </P>

              <P fontSize={"sm"} color={"fg.subtle"}>
                {t["settings.api_webhook.api_key_description"]()}
              </P>
            </VStack>

            <Badge colorPalette={"neutral"} variant={"subtle"}>
              {t["settings.api_webhook.api_key_status_inactive"]()}
            </Badge>
          </HStack>
        </VStack>
      </Container.Body>
    </Container.Root>
  );
}
