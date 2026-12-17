import { Logo } from "@/design-system/components/branding/logo/logo";
import { Button } from "@/design-system/components/button/button/button";
import { Loader } from "@/design-system/components/feedback/loader/loader";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { HStack, VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { PageContainer } from "@/design-system/components/layout/page-container/page-container";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P, PSerif } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { useSsoCallbackMutation } from "@/features/auth/hooks/use-sso-callback.mutation";
import { useSsoSigninMutation } from "@/features/auth/hooks/use-sso-signin.mutation";
import type { SsoCallbackSearch } from "@/features/auth/types/sso.type";
import { Link, useSearch } from "@tanstack/react-router";
import { WarningIcon, ArrowLeftIcon, ArrowsClockwiseIcon, ShieldCheckIcon } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";

export const SsoCallbackPage = () => {
  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);

  // Hooks
  const search = useSearch({ strict: false }) as SsoCallbackSearch;
  const ssoCallbackMutation = useSsoCallbackMutation();
  const ssoSigninMutation = useSsoSigninMutation();

  // Refs
  const hasTriggeredRef = useRef<boolean>(false);

  // Derived Values
  const code = search.code;
  const state = search.state;
  const ssoError = search.error || search.error_description;

  const isInvalidParams = !code || !state;
  const errorMessage =
    ssoError ||
    (ssoCallbackMutation.error
      ? ssoCallbackMutation.error.message
      : isInvalidParams
        ? "Parameter otorisasi SSO tidak lengkap atau tidak valid."
        : null);

  const isProcessing = ssoCallbackMutation.isPending;

  // Effects
  useEffect(() => {
    if (code && state && !hasTriggeredRef.current && !ssoError) {
      hasTriggeredRef.current = true;
      ssoCallbackMutation.mutate({ code, state });
    }
  }, [code, state, ssoError, ssoCallbackMutation]);

  // Handlers
  const handleRetry = () => {
    if (code && state) {
      ssoCallbackMutation.mutate({ code, state });
    } else {
      ssoSigninMutation.mutate();
    }
  };

  return (
    <PageContainer p={4}>
      <VStack
        m={"auto"}
        maxW={"540px"}
        w={"full"}
        py={12}
        px={[4, null, 8]}
        borderWidth={"1px"}
        borderColor={"border.subtle"}
        rounded={radii.container}
        bg={"bg.subtle"}
        shadow={"sm"}
        gap={6}
        align={"center"}
        textAlign={"center"}
      >
        <HStack align={"center"} justify={"center"} gap={4}>
          <Logo boxSize={32} />

          <VStack align={"start"} gap={0}>
            <P fontSize={"md"} fontWeight={"semibold"}>
              {"Exium Design System"}
            </P>

            <PSerif fontSize={"xs"} color={"fg.muted"}>
              {"Single Sign-On Authentication"}
            </PSerif>
          </VStack>
        </HStack>

        <Badge size={"lg"} colorPalette={"purple"}>
          <AppIcon icon={ShieldCheckIcon} size={"sm"} />

          <P fontSize={"xs"} fontWeight={"semibold"} letterSpacing={"wider"}>
            {"SSO KEYCLOAK INTERNAL"}
          </P>
        </Badge>

        {errorMessage ? (
          <VStack gap={4} w={"full"} align={"center"}>
            <HStack
              p={3}
              bg={"bg.error"}
              borderColor={"border.error"}
              borderWidth={"1px"}
              rounded={radii.component}
              w={"full"}
              gap={3}
              align={"start"}
              textAlign={"left"}
            >
              <AppIcon
                icon={WarningIcon}
                color={"fg.error"}
                size={"md"}
              />

              <VStack gap={1} flex={1}>
                <P fontWeight={"semibold"} color={"fg.error"}>
                  {"Autentikasi SSO Gagal"}
                </P>

                <P fontSize={"sm"} color={"fg.error"}>
                  {errorMessage}
                </P>
              </VStack>
            </HStack>

            <HStack gap={3} w={"full"} justify={"center"} mt={2}>
              <Button
                variant={"outline"}
                onClick={handleRetry}
                loading={
                  ssoCallbackMutation.isPending || ssoSigninMutation.isPending
                }
              >
                <AppIcon icon={ArrowsClockwiseIcon} />
                {"Coba Lagi"}
              </Button>

              <Link to={"/"}>
                <Button primary={true}>
                  <AppIcon icon={ArrowLeftIcon} />
                  {"Kembali ke Login"}
                </Button>
              </Link>
            </HStack>
          </VStack>
        ) : (
          <VStack gap={4} py={4} align={"center"}>
            <Loader size={"xl"} color={`${colorPalette}.solid`} />

            <VStack gap={1} align={"center"}>
              <P fontSize={"lg"} fontWeight={"semibold"}>
                {"Memverifikasi Sesi SSO..."}
              </P>

              <P fontSize={"sm"} color={"fg.muted"}>
                {isProcessing
                  ? "Menukar kode otorisasi dan memvalidasi profil kepegawaian Anda..."
                  : "Menghubungkan ke server autentikasi internal ATR/BPN..."}
              </P>
            </VStack>
          </VStack>
        )}
      </VStack>
    </PageContainer>
  );
};
