// src/features/settings/pages/integration/integration.settings-page.tsx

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
import { useState } from "react";

export function IntegrationSettingsPage() {
  // States
  const [autoSync, setAutoSync] = useState(true);
  const [printerEnabled, setPrinterEnabled] = useState(false);

  return (
    <Container.Root gap={4} w={"full"}>
      <Container.Body p={4}>
        <VStack gap={4} w={"full"}>
          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"Sinkronisasi Cloud Otomatis"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Sinkronkan transaksi, data ternak, atau absensi saat perangkat kembali online."}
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
              <P fontWeight={"medium"}>{"Printer Struk / Label Lokal"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Hubungkan printer thermal Bluetooth/USB untuk cetak struk atau label identifikasi."}
              </P>
            </VStack>

            <Switch
              checked={printerEnabled}
              onCheckedChange={(e) => setPrinterEnabled(e.checked)}
            />
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"API & Webhook Eksternal"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Integrasi dengan payment gateway, HRIS, timbangan digital, atau sensor IoT."}
              </P>
            </VStack>

            <Badge colorPalette={"gray"} variant={"subtle"}>
              {"Belum Dikonfigurasi"}
            </Badge>
          </HStack>
        </VStack>
      </Container.Body>
    </Container.Root>
  );
}
