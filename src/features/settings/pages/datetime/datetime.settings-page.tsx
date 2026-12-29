// src/features/settings/pages/datetime/datetime.settings-page.tsx

"use client";

import SelectInput from "@/design-system/components/input/select-input/select-input";
import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { useNavModalContext } from "@/design-system/components/overlay/nav-modal/nav-modal";
import { P } from "@/design-system/components/typography/p/p";
import { useAppConfigStore } from "@/design-system/stores/app-config-store";
import type { AppNumberFormat } from "@/design-system/stores/types/app-config-store.type";
import { t } from "@/shared/libs/i18n";
import { useState } from "react";

const TIMEZONE_OPTIONS = [
  { label: "WIB (Asia/Jakarta, UTC+7)", value: "Asia/Jakarta" },
  { label: "WITA (Asia/Makassar, UTC+8)", value: "Asia/Makassar" },
  { label: "WIT (Asia/Jayapura, UTC+9)", value: "Asia/Jayapura" },
  { label: "UTC (Coordinated Universal Time)", value: "UTC" },
];

const DATE_FORMAT_OPTIONS = [
  { label: "DD/MM/YYYY (21/12/2026)", value: "dd/MM/yyyy" },
  { label: "DD MMM YYYY (21 Des 2026)", value: "dd MMM yyyy" },
  { label: "YYYY-MM-DD (2026-12-21)", value: "yyyy-MM-dd" },
  { label: "MM/DD/YYYY (12/21/2026)", value: "MM/dd/yyyy" },
];

const TIME_FORMAT_OPTIONS = [
  { label: "24 Jam (14:30)", value: "24h" },
  { label: "12 Jam (02:30 PM)", value: "12h" },
];

const FIRST_DAY_OPTIONS = [
  { label: "Senin", value: "monday" },
  { label: "Minggu", value: "sunday" },
];

const NUMBER_FORMAT_OPTIONS: Array<{ label: string; value: AppNumberFormat }> =
  [
    { label: "1.234.567,89 (id-ID)", value: "id-ID" },
    { label: "1,234,567.89 (en-US)", value: "en-US" },
  ];

export function DatetimeSettingsPage() {
  // Contexts
  const { modalKey } = useNavModalContext();

  // Stores
  const numberFormat = useAppConfigStore((s) => s.numberFormat);
  const setNumberFormat = useAppConfigStore((s) => s.setNumberFormat);

  // States
  const [timezone, setTimezone] = useState("Asia/Jakarta");
  const [dateFormat, setDateFormat] = useState("dd/MM/yyyy");
  const [timeFormat, setTimeFormat] = useState("24h");
  const [firstDay, setFirstDay] = useState("monday");

  return (
    <Container.Root gap={4} w={"full"}>
      <Container.Body p={4}>
        <VStack gap={4} w={"full"}>
          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"Zona Waktu"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {
                  "Acuan waktu untuk struk transaksi, log absensi, dan jadwal operasional."
                }
              </P>
            </VStack>

            <SelectInput
              modalKey={`${modalKey}.timezone`}
              w={"240px"}
              options={TIMEZONE_OPTIONS}
              value={timezone}
              clearable={false}
              onValueChange={(next) => {
                if (next) setTimezone(next);
              }}
            />
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"Format Tanggal"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {
                  "Format tampilan tanggal di tabel, laporan, dan cetakan dokumen."
                }
              </P>
            </VStack>

            <SelectInput
              modalKey={`${modalKey}.date-format`}
              w={"240px"}
              options={DATE_FORMAT_OPTIONS}
              value={dateFormat}
              clearable={false}
              onValueChange={(next) => {
                if (next) setDateFormat(next);
              }}
            />
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"Format Waktu"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {"Pilih tampilan jam 24 jam atau 12 jam (AM/PM)."}
              </P>
            </VStack>

            <SelectInput
              modalKey={`${modalKey}.time-format`}
              w={"240px"}
              options={TIME_FORMAT_OPTIONS}
              value={timeFormat}
              clearable={false}
              onValueChange={(next) => {
                if (next) setTimeFormat(next);
              }}
            />
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"Hari Pertama Minggu"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {
                  "Menentukan awal minggu pada kalender shift, laporan mingguan, dan penjadwalan."
                }
              </P>
            </VStack>

            <SelectInput
              modalKey={`${modalKey}.first-day`}
              w={"240px"}
              options={FIRST_DAY_OPTIONS}
              value={firstDay}
              clearable={false}
              onValueChange={(next) => {
                if (next) setFirstDay(next);
              }}
            />
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
            <VStack gap={0.5}>
              <P fontWeight={"medium"}>{"Format Angka"}</P>
              <P fontSize={"sm"} color={"fg.subtle"}>
                {
                  "Pemisah ribuan dan desimal pada input angka, tabel lookup, dan laporan."
                }
              </P>
            </VStack>

            <SelectInput
              modalKey={`${modalKey}.number-format`}
              w={"240px"}
              options={NUMBER_FORMAT_OPTIONS}
              value={numberFormat}
              clearable={false}
              onValueChange={(next) => {
                if (next === "id-ID" || next === "en-US") {
                  setNumberFormat(next);
                }
              }}
            />
          </HStack>
        </VStack>
      </Container.Body>

      <P fontSize={"xs"} color={"fg.subtle"} mx={4}>
        {t["settings.local_storage_hint"]()}
      </P>
    </Container.Root>
  );
}
