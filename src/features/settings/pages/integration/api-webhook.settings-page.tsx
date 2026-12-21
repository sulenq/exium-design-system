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
              <P fontWeight={"medium"}>{"Webhook Event"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Kirim notifikasi real-time ke sistem eksternal (payment gateway, HRIS, atau IoT)."}
              </P>
            </VStack>

            <Badge colorPalette={"neutral"} variant={"subtle"}>
              {"Belum Dikonfigurasi"}
            </Badge>
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"REST API Key"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Akses integrasi terprogram untuk aplikasi pihak ketiga."}
              </P>
            </VStack>

            <Badge colorPalette={"neutral"} variant={"subtle"}>
              {"Tidak Aktif"}
            </Badge>
          </HStack>
        </VStack>
      </Container.Body>
    </Container.Root>
  );
}

