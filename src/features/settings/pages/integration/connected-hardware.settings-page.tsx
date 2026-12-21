// src/features/settings/pages/integration/connected-hardware.settings-page.tsx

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
import type { HardwareDeviceItem } from "@/features/settings/types/integration-settings.type";
import { t } from "@/shared/libs/i18n";
import { Fragment, useState } from "react";

const INITIAL_HARDWARE: HardwareDeviceItem[] = [
  {
    id: "hw-printer",
    name: "Epson TM-T82X (Struk Kasir)",
    category: "Printer Thermal",
    connection: "LAN",
    connected: true,
  },
  {
    id: "hw-rfid",
    name: "RFID Reader UHF-200",
    category: "Scanner RFID / Ear Tag",
    connection: "Bluetooth",
    connected: false,
  },
  {
    id: "hw-scale",
    name: "Timbangan Digital CAS-30",
    category: "Timbangan",
    connection: "USB",
    connected: false,
  },
];

export function ConnectedHardwareSettingsPage() {
  // States
  const [devices, setDevices] =
    useState<HardwareDeviceItem[]>(INITIAL_HARDWARE);

  const toggleConnection = (id: string) => {
    setDevices((prev) =>
      prev.map((d) => (d.id === id ? { ...d, connected: !d.connected } : d)),
    );
  };

  return (
    <Container.Root gap={4} w={"full"}>
      <Container.Body p={4}>
        <VStack gap={4} w={"full"}>
          {devices.map((device, idx) => (
            <Fragment key={device.id}>
              {idx > 0 && <Separator borderColor={"border.subtle"} />}

              <HStack
                justify={"space-between"}
                align={"center"}
                gap={4}
                w={"full"}
              >
                <VStack gap={0.5}>
                  <HStack align={"center"} gap={2}>
                    <P fontWeight={"medium"}>{device.name}</P>

                    <Badge colorPalette={"neutral"} variant={"subtle"}>
                      {device.connection}
                    </Badge>
                  </HStack>

                  <P fontSize={"sm"} color={"fg.subtle"}>
                    {`${device.category} · ${device.connected ? t["settings.connected_hardware.status_connected"]() : t["settings.connected_hardware.status_disconnected"]()}`}
                  </P>
                </VStack>

                <HStack gap={2}>
                  {device.connected && (
                    <Button
                      variant={"outline"}
                      onClick={() =>
                        toast.success(
                          t["settings.connected_hardware.test_success"]({
                            name: device.name,
                          }),
                        )
                      }
                    >
                      {t["settings.connected_hardware.test_button"]()}
                    </Button>
                  )}

                  <Button
                    variant={device.connected ? "outline" : "solid"}
                    primary={!device.connected}
                    onClick={() => toggleConnection(device.id)}
                  >
                    {device.connected
                      ? t["settings.connected_hardware.disconnect_button"]()
                      : t["settings.connected_hardware.connect_button"]()}
                  </Button>
                </HStack>
              </HStack>
            </Fragment>
          ))}
        </VStack>
      </Container.Body>
    </Container.Root>
  );
}
