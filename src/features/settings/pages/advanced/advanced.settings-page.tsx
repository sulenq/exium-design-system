// src/features/settings/pages/advanced/advanced.settings-page.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
import { Switch } from "@/design-system/components/input/switch/switch";
import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { toast } from "@/design-system/components/toast";
import { P } from "@/design-system/components/typography/p/p";
import { useState } from "react";

export function AdvancedSettingsPage() {
  // States
  const [offlineMode, setOfflineMode] = useState(true);

  const handleClearCache = () => {
    toast.success("Cache lokal berhasil dibersihkan.");
  };

  return (
    <Container.Root gap={4} w={"full"}>
      <Container.Body p={4}>
        <VStack gap={4} w={"full"}>
          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"Mode Offline"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Izinkan aplikasi tetap berjalan saat koneksi internet terputus di lapangan atau outlet."}
              </P>
            </VStack>

            <Switch
              checked={offlineMode}
              onCheckedChange={(e) => setOfflineMode(e.checked)}
            />
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"Bersihkan Cache Lokal"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Hapus data sementara di browser untuk menyegarkan tampilan dan katalog terbaru."}
              </P>
            </VStack>

            <Button variant={"outline"} onClick={handleClearCache}>
              {"Bersihkan"}
            </Button>
          </HStack>
        </VStack>
      </Container.Body>
    </Container.Root>
  );
}
