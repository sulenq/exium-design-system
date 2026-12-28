// src/features/settings/pages/language/language.settings-page.tsx

"use client";

import SelectInput from "@/design-system/components/input/select-input/select-input";
import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { useNavModalContext } from "@/design-system/components/overlay/nav-modal/nav-modal";
import { P } from "@/design-system/components/typography/p/p";
import type { LanguageSettingsPageProps } from "@/features/settings/types/settings.type";
import type { Locale } from "@/paraglide/runtime";
import { t } from "@/shared/libs/i18n";
import { useLocale } from "@/shared/libs/i18n/locale-provider";

const LANGUAGE_OPTIONS = [
  { label: "Indonesia", value: "id" },
  { label: "English", value: "en" },
];

export const LanguageSettingsPage = (props: LanguageSettingsPageProps) => {
  // Props
  const { ...restProps } = props;

  // Contexts
  const { modalKey } = useNavModalContext();
  const { locale, setLocale } = useLocale();

  return (
    <Container.Root gap={4} w={"full"} {...restProps}>
      <Container.Body p={4}>
        <HStack justify={"space-between"} align={"center"} gap={4} w={"full"}>
          <VStack gap={1}>
            <P fontWeight={"medium"}>{t["settings.language.title"]()}</P>
            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.language.select_description"]()}
            </P>
          </VStack>

          <SelectInput
            modalKey={`${modalKey}.language-select`}
            w={"180px"}
            options={LANGUAGE_OPTIONS}
            value={locale}
            onValueChange={(next) => {
              if (next === "id" || next === "en") {
                setLocale(next as Locale);
              }
            }}
          />
        </HStack>
      </Container.Body>

      <VStack>
        <P fontSize={"xs"} color={"fg.subtle"} mx={4}>
          {t["settings.language.helper"]()}
        </P>

        <P fontSize={"xs"} color={"fg.subtle"} mx={4}>
          {t["settings.local_storage_hint"]()}
        </P>
      </VStack>
    </Container.Root>
  );
};
