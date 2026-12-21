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

export function SupportSettingsPage() {
  const handleReportIssue = () => {
    toast.info("Form laporan kendala siap dihubungkan ke kanal dukungan.");
  };

  return (
    <Container.Root gap={4} w={"full"}>
      <Container.Body p={4}>
        <VStack gap={4} w={"full"}>
          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"Pusat Bantuan & Panduan"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Pelajari panduan operasional harian, alur transaksi, dan manajemen pengguna."}
              </P>
            </VStack>

            <Button variant={"outline"} onClick={handleReportIssue}>
              {"Buka Panduan"}
            </Button>
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"Laporkan Kendala"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Kirim laporan bug atau permintaan fitur langsung ke tim teknis."}
              </P>
            </VStack>

            <Button variant={"outline"} onClick={handleReportIssue}>
              {"Kirim Laporan"}
            </Button>
          </HStack>
        </VStack>
      </Container.Body>
    </Container.Root>
  );
}
