// src/features/settings/pages/integration/connected-device.settings-page.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { toast } from "@/design-system/components/toast";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import type { ConnectedSessionItem } from "@/features/settings/types/integration-settings.type";
import { t } from "@/shared/libs/i18n";
import { Fragment, useState } from "react";

const INITIAL_SESSIONS: ConnectedSessionItem[] = [
  {
    id: "dev-current",
    deviceName: "Chrome · Linux Desktop",
    platform: "Web",
    location: "Jakarta, ID",
    lastActive: "Aktif sekarang",
    isCurrent: true,
  },
  {
    id: "dev-tablet-pos",
    deviceName: "Galaxy Tab A9 · Kasir 1",
    platform: "Android",
    location: "Jakarta, ID",
    lastActive: "12 menit lalu",
    isCurrent: false,
  },
  {
    id: "dev-phone-staff",
    deviceName: "iPhone 14 · Supervisor",
    platform: "iOS",
    location: "Bandung, ID",
    lastActive: "2 jam lalu",
    isCurrent: false,
  },
];

export function ActiveSessionSettingsPage() {
  // States
  const [sessions, setSessions] =
    useState<ConnectedSessionItem[]>(INITIAL_SESSIONS);

  const handleLogoutDevice = (id: string, name: string) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
    toast.success(t["settings.connected_device.logout_success"]({ name }));
  };

  const handleLogoutAllOthers = () => {
    setSessions((prev) => prev.filter((item) => item.isCurrent));
    toast.success(t["settings.connected_device.logout_all_success"]());
  };

  const otherCount = sessions.filter((s) => !s.isCurrent).length;

  return (
    <Container.Root gap={4} w={"full"}>
      <Container.Body p={4}>
        <VStack gap={4} w={"full"}>
          {sessions.map((session, idx) => (
            <Fragment key={session.id}>
              {idx > 0 && <Separator borderColor={"border.subtle"} />}

              <HStack
                justify={"space-between"}
                align={"center"}
                gap={4}
                w={"full"}
              >
                <VStack gap={0.5}>
                  <HStack align={"center"} gap={2}>
                    <P fontWeight={"medium"}>{session.deviceName}</P>

                    {session.isCurrent && (
                      <Badge colorPalette={"green"} variant={"subtle"}>
                        {t["settings.connected_device.current_badge"]()}
                      </Badge>
                    )}
                  </HStack>

                  <P fontSize={"sm"} color={"fg.subtle"}>
                    {`${session.platform} · ${session.location} · ${session.lastActive}`}
                  </P>
                </VStack>

                {!session.isCurrent && (
                  <Button
                    colorPalette={"red"}
                    onClick={() =>
                      handleLogoutDevice(session.id, session.deviceName)
                    }
                  >
                    {t["settings.connected_device.logout_button"]()}
                  </Button>
                )}
              </HStack>
            </Fragment>
          ))}
        </VStack>
      </Container.Body>

      {otherCount > 0 && (
        <HStack justify={"end"} w={"full"} px={4}>
          <Button colorPalette={"red"} onClick={handleLogoutAllOthers}>
            {t["settings.connected_device.logout_all_button"]({
              count: String(otherCount),
            })}
          </Button>
        </HStack>
      )}
    </Container.Root>
  );
}
