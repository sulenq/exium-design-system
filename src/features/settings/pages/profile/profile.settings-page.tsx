// src/features/settings/pages/profile/profile.settings-page.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Field } from "@/design-system/components/input/field/field";
import { Fieldset } from "@/design-system/components/input/fieldset/fieldset";
import { Input } from "@/design-system/components/input/input/input";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import { Container } from "@/design-system/components/layout/container/container";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Avatar } from "@/design-system/components/media/avatar/avatar";
import { useNavModalContext } from "@/design-system/components/overlay/nav-modal/nav-modal";
import { toast } from "@/design-system/components/toast";
import { P } from "@/design-system/components/typography/p/p";
import { ResetPasswordTrigger } from "@/features/auth/components/ui/reset-password-modal";
import { useAuthSession } from "@/features/auth/hooks/use-auth-session";
import type {
  ProfileSettingsPageProps,
  SettingsActivityLogItem,
  SettingsAuthLogItem,
  SettingsProfileFormValues,
} from "@/features/settings/types/settings.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import { Box } from "@/design-system/components/layout/box/box";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ActivityIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  KeyIcon,
} from "@phosphor-icons/react";
import { useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

const PROFILE_SCHEMA = z.object({
  name: z.string().min(1, "Nama wajib diisi."),
  email: z.string().email("Format email tidak valid."),
});

const DUMMY_AUTH_LOGS: SettingsAuthLogItem[] = [
  {
    id: "auth-1",
    action: "Sign in",
    createdAt: "17 Des 2026, 08:15",
    ip: "192.168.1.24",
    userAgent: "Mozilla/5.0 (X11; Linux x86_64) Firefox/134.0",
  },
  {
    id: "auth-2",
    action: "Sign out",
    createdAt: "16 Des 2026, 18:42",
    ip: "192.168.1.24",
    userAgent: "Mozilla/5.0 (X11; Linux x86_64) Firefox/134.0",
  },
  {
    id: "auth-3",
    action: "Sign in",
    createdAt: "16 Des 2026, 09:05",
    ip: "10.0.4.12",
    userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0",
  },
];

const DUMMY_ACTIVITY_LOGS: SettingsActivityLogItem[] = [
  {
    id: "act-1",
    action: "Memperbarui pengaturan tampilan",
    createdAt: "17 Des 2026, 10:20",
    description: "Mengubah warna aksen tema dan sudut membulat kontainer.",
  },
  {
    id: "act-2",
    action: "Menyimpan perubahan denah lantai",
    createdAt: "16 Des 2026, 22:38",
    description: "Memperbarui visibilitas dinding 3D pada Floorplan Builder.",
  },
  {
    id: "act-3",
    action: "Mengubah profil pengguna",
    createdAt: "15 Des 2026, 14:12",
    description: "Memperbarui nama tampilan akun.",
  },
];

const PersonalInformationSection = () => {
  // Contexts
  const { modalKey } = useNavModalContext();

  // Hooks
  const { user } = useAuthSession();

  // Refs
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  // States
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | undefined>(
    undefined,
  );

  const form = useForm<SettingsProfileFormValues>({
    resolver: zodResolver(PROFILE_SCHEMA),
    defaultValues: {
      name: user?.name || "Exium User",
      email: user?.email || "user@exium.id",
    },
  });

  const watchedName = useWatch({ control: form.control, name: "name" });
  const watchedEmail = useWatch({ control: form.control, name: "email" });
  // Handlers
  const onSubmit = (values: SettingsProfileFormValues) => {
    toast.success(`Profil "${values.name}" berhasil disimpan.`);
  };

  return (
    <Container.Root gap={2} w={"full"}>
      <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"}>
        {"Informasi Pribadi"}
      </P>

      <Container.Body p={4}>
          <VStack
            as={"form"}
            gap={4}
            w={"full"}
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <Fieldset w={"full"} gap={4}>
              <Field label={"Avatar"}>
                <HStack gap={4} align={"center"} w={"full"}>
                  <Avatar
                    size={"xl"}
                    name={watchedName}
                    src={avatarPreviewUrl}
                  />

                  <VStack gap={1.5}>
                    <input
                      ref={avatarInputRef}
                      type={"file"}
                      accept={"image/png,image/jpeg"}
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setAvatarPreviewUrl(URL.createObjectURL(file));
                      }}
                    />

                    <HStack gap={2}>
                      <Button
                        type={"button"}
                        variant={"outline"}
                        w={"fit"}
                        onClick={() => avatarInputRef.current?.click()}
                      >
                        {"Unggah Avatar"}
                      </Button>

                      {avatarPreviewUrl && (
                        <Button
                          type={"button"}
                          variant={"ghost"}
                          colorPalette={"red"}
                          w={"fit"}
                          onClick={() => setAvatarPreviewUrl(undefined)}
                        >
                          {"Hapus"}
                        </Button>
                      )}
                    </HStack>

                    <P fontSize={"xs"} color={"fg.subtle"}>
                      {"Format PNG atau JPG, maksimal 2 MB."}
                    </P>
                  </VStack>
                </HStack>
              </Field>

              <Field
                label={"Nama Lengkap"}
                invalid={Boolean(form.formState.errors.name)}
                errorText={form.formState.errors.name?.message}
              >
                <Input
                  w={"full"}
                  placeholder={"Masukkan nama lengkap"}
                  {...form.register("name")}
                />
              </Field>

              <Field
                label={"Email"}
                invalid={Boolean(form.formState.errors.email)}
                errorText={form.formState.errors.email?.message}
              >
                <Input
                  w={"full"}
                  type={"email"}
                  placeholder={"user@exium.id"}
                  {...form.register("email")}
                />
              </Field>
            </Fieldset>

            <HStack justify={"space-between"} align={"center"} w={"full"} pt={2}>
              <ResetPasswordTrigger
                modalKey={`${modalKey}.reset-password`}
                defaultEmail={watchedEmail}
              >
                <Button type={"button"} variant={"outline"}>
                  <AppIcon icon={KeyIcon} />
                  {"Ubah Password"}
                </Button>
              </ResetPasswordTrigger>

              <Button type={"submit"} primary={true}>
                {"Simpan"}
              </Button>
            </HStack>
          </VStack>
        </Container.Body>
    </Container.Root>
  );
};

const AuthLogSection = () => {
  // States
  const [search, setSearch] = useState<string>("");

  // Derived Values
  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return DUMMY_AUTH_LOGS;
    return DUMMY_AUTH_LOGS.filter(
      (log) =>
        log.action.toLowerCase().includes(q) ||
        log.ip.toLowerCase().includes(q) ||
        log.userAgent.toLowerCase().includes(q),
    );
  }, [search]);

  return (
    <Container.Root gap={2} w={"full"}>
      <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"}>
        {"Riwayat Autentikasi"}
      </P>

      <Container.Body p={0}>
          <VStack p={4} w={"full"}>
            <SearchInput
              w={"full"}
              value={search}
              onValueChange={setSearch}
              placeholder={"Cari IP atau perangkat..."}
            />
          </VStack>

          <Separator borderColor={"border.subtle"} />

          {isEmptyArray(filteredLogs) && (
            <P fontSize={"sm"} color={"fg.muted"} textAlign={"center"} p={4}>
              {"Tidak ada riwayat autentikasi."}
            </P>
          )}

          {!isEmptyArray(filteredLogs) && (
            <VStack w={"full"}>
              {filteredLogs.map((log, index) => {
                const isSignin = log.action === "Sign in";

                return (
                  <HStack
                    key={log.id}
                    align={"center"}
                    gap={4}
                    p={4}
                    justify={"space-between"}
                    borderTop={index === 0 ? undefined : "1px solid"}
                    borderColor={"border.subtle"}
                    w={"full"}
                  >
                    <Box
                      p={1.5}
                      rounded={"full"}
                      bg={isSignin ? "bg.success" : "bg.error"}
                      flexShrink={0}
                    >
                      <AppIcon
                        icon={isSignin ? ArrowDownIcon : ArrowUpIcon}
                        color={isSignin ? "fg.success" : "fg.error"}
                      />
                    </Box>

                    <VStack flex={1} gap={0.5}>
                      <P fontWeight={"medium"}>{log.createdAt}</P>
                      <P fontSize={"sm"} color={"fg.subtle"}>
                        {log.ip}
                      </P>
                    </VStack>

                    <P
                      fontSize={"sm"}
                      color={"fg.subtle"}
                      textAlign={"right"}
                      lineClamp={2}
                      maxW={"220px"}
                    >
                      {log.userAgent}
                    </P>
                  </HStack>
                );
              })}
            </VStack>
          )}
        </Container.Body>
    </Container.Root>
  );
};

const ActivityLogSection = () => {
  // States
  const [search, setSearch] = useState<string>("");

  // Derived Values
  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return DUMMY_ACTIVITY_LOGS;
    return DUMMY_ACTIVITY_LOGS.filter(
      (log) =>
        log.action.toLowerCase().includes(q) ||
        log.description.toLowerCase().includes(q),
    );
  }, [search]);

  return (
    <Container.Root gap={2} w={"full"}>
      <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"}>
        {"Log Aktivitas"}
      </P>

      <Container.Body p={0}>
          <VStack p={4} w={"full"}>
            <SearchInput
              w={"full"}
              value={search}
              onValueChange={setSearch}
              placeholder={"Cari aktivitas..."}
            />
          </VStack>

          <Separator borderColor={"border.subtle"} />

          {isEmptyArray(filteredLogs) && (
            <P fontSize={"sm"} color={"fg.muted"} textAlign={"center"} p={4}>
              {"Tidak ada aktivitas ditemukan."}
            </P>
          )}

          {!isEmptyArray(filteredLogs) && (
            <VStack w={"full"}>
              {filteredLogs.map((log, index) => (
                <HStack
                  key={log.id}
                  align={"center"}
                  gap={4}
                  p={4}
                  justify={"space-between"}
                  borderTop={index === 0 ? undefined : "1px solid"}
                  borderColor={"border.subtle"}
                  w={"full"}
                >
                  <Box
                    p={1.5}
                    rounded={"full"}
                    bg={"bg.subtle"}
                    flexShrink={0}
                  >
                    <AppIcon icon={ActivityIcon} color={"fg.muted"} />
                  </Box>

                  <VStack flex={1} gap={0.5}>
                    <P fontWeight={"medium"}>{log.action}</P>
                    <P fontSize={"sm"} color={"fg.subtle"}>
                      {log.description}
                    </P>
                  </VStack>

                  <P
                    fontSize={"xs"}
                    color={"fg.subtle"}
                    textAlign={"right"}
                    flexShrink={0}
                  >
                    {log.createdAt}
                  </P>
                </HStack>
              ))}
            </VStack>
          )}
        </Container.Body>
    </Container.Root>
  );
};

export const ProfileSettingsPage = (props: ProfileSettingsPageProps) => {
  // Props
  const { ...restProps } = props;

  return (
    <VStack gap={6} w={"full"} pb={6} {...restProps}>
      <PersonalInformationSection />
      <AuthLogSection />
      <ActivityLogSection />
    </VStack>
  );
};
