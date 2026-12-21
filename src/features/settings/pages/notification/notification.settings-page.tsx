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
              <P fontWeight={"medium"}>{"Notifikasi Dalam Aplikasi"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Tampilkan banner dan lencana untuk pesanan, jadwal, atau persetujuan baru."}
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
              <P fontWeight={"medium"}>{"Suara Peringatan"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Putar nada singkat saat ada transaksi masuk, pengingat pakan, atau permintaan baru."}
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
              <P fontWeight={"medium"}>{"Ringkasan Email Harian"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Kirim rekap operasional harian (penjualan, absensi, atau status stok/ternak) ke email."}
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
              <P fontWeight={"medium"}>{"Peringatan Prioritas"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Tandai kondisi kritis seperti stok menipis, anomali kesehatan, atau approval mendesak."}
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
