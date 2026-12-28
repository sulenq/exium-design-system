// src/features/settings/pages/support/support.settings-page.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { toast } from "@/design-system/components/toast";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";

export function SupportSettingsPage() {
  const handleReportIssue = () => {
    toast.info(t["settings.support.report_issue_toast"]());
  };

  return (
    <Container.Root gap={4} w={"full"}>
      <Container.Body p={4}>
        <VStack gap={4} w={"full"}>
          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>
                {t["settings.support.help_center_title"]()}
              </P>

              <P fontSize={"sm"} color={"fg.subtle"}>
                {t["settings.support.help_center_description"]()}
              </P>
            </VStack>

            <Button variant={"outline"} onClick={handleReportIssue}>
              {t["settings.support.help_center_button"]()}
            </Button>
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>
                {t["settings.support.report_issue_title"]()}
              </P>

              <P fontSize={"sm"} color={"fg.subtle"}>
                {t["settings.support.report_issue_description"]()}
              </P>
            </VStack>

            <Button variant={"outline"} onClick={handleReportIssue}>
              {t["settings.support.report_issue_button"]()}
            </Button>
          </HStack>
        </VStack>
      </Container.Body>
    </Container.Root>
  );
}
