// src/features/settings/pages/notification/notification.settings-page.tsx

"use client";

import { Switch } from "@/design-system/components/input/switch/switch";
import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";
import { useState } from "react";

export function NotificationSettingsPage() {
  // States
  const [inAppAlert, setInAppAlert] = useState(true);
  const [soundAlert, setSoundAlert] = useState(true);
  const [emailSummary, setEmailSummary] = useState(false);
  const [priorityAlert, setPriorityAlert] = useState(true);

  return (
    <Container.Root gap={4} w={"full"}>
      <Container.Body p={4}>
        <VStack gap={4} w={"full"}>
          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>
                {t["settings.notification.in_app_title"]()}
              </P>

              <P fontSize={"sm"} color={"fg.subtle"}>
                {t["settings.notification.in_app_description"]()}
              </P>
            </VStack>

            <Switch
              checked={inAppAlert}
              onCheckedChange={(e) => setInAppAlert(e.checked)}
            />
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>
                {t["settings.notification.sound_title"]()}
              </P>

              <P fontSize={"sm"} color={"fg.subtle"}>
                {t["settings.notification.sound_description"]()}
              </P>
            </VStack>

            <Switch
              checked={soundAlert}
              onCheckedChange={(e) => setSoundAlert(e.checked)}
            />
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>
                {t["settings.notification.email_summary_title"]()}
              </P>

              <P fontSize={"sm"} color={"fg.subtle"}>
                {t["settings.notification.email_summary_description"]()}
              </P>
            </VStack>

            <Switch
              checked={emailSummary}
              onCheckedChange={(e) => setEmailSummary(e.checked)}
            />
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>
                {t["settings.notification.priority_title"]()}
              </P>

              <P fontSize={"sm"} color={"fg.subtle"}>
                {t["settings.notification.priority_description"]()}
              </P>
            </VStack>

            <Switch
              checked={priorityAlert}
              onCheckedChange={(e) => setPriorityAlert(e.checked)}
            />
          </HStack>
        </VStack>
      </Container.Body>
    </Container.Root>
  );
}
