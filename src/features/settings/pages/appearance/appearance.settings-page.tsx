// src/features/settings/pages/appearance/appearance.settings-page.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
import { ColorModeToggleTrigger } from "@/design-system/components/button/color-mode/color-mode";
import { RadioIndicator } from "@/design-system/components/input/radio-indicator/radio-indicator";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { Switch } from "@/design-system/components/input/switch/switch";
import { Box } from "@/design-system/components/layout/box/box";
import type { BoxProps } from "@/design-system/components/layout/box/box.type";
import { Container } from "@/design-system/components/layout/container/container";
import { Center } from "@/design-system/components/layout/center/center";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { HScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { toast } from "@/design-system/components/toast";
import { P } from "@/design-system/components/typography/p/p";
import { COLOR_PALETTES_LIST } from "@/design-system/constants/colors";
import { ROUNDED_PRESETS_LIST } from "@/design-system/constants/rounded-presets";
import { useColorMode } from "@/design-system/hooks/use-color-mode";
import {
  DEFAULT_LAYOUT_CONFIG,
  useLayoutStore,
} from "@/design-system/stores/layout-store";
import {
  useSetTheme,
  useThemeAmbience,
  useThemeAnimationsEnabled,
  useThemeBlurEffectsEnabled,
  useThemeColorPalette,
  useThemeRadii,
} from "@/design-system/stores/theme-store";
import type {
  AppearanceDisplaySkeletonProps,
  AppearanceSettingsPageProps,
} from "@/features/settings/types/settings.type";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { t } from "@/shared/libs/i18n";
import { startTransition, useState } from "react";

export const AppearanceSettingsPage = (props: AppearanceSettingsPageProps) => {
  // Props
  const { ...restProps } = props;

  return (
    <VStack gap={6} w={"full"} {...restProps}>
      <ColorModeSection />
      <ThemePaletteSection />
      <RoundedSection />
      <EffectsSection />
      <ConstrainedContainerSection />
      <P fontSize={"xs"} color={"fg.subtle"} mx={4}>
        {t["settings.local_storage_hint"]()}
      </P>
    </VStack>
  );
};

const PreviewBar = (props: BoxProps) => {
  return (
    <Box h={"10px"} w={"full"} bg={"bg.muted"} rounded={"full"} {...props} />
  );
};

const DisplaySkeleton = (props: AppearanceDisplaySkeletonProps) => {
  // Props
  const { colorMode, ...restProps } = props;

  // Stores
  const radii = useThemeRadii();

  // Constants
  const palette = {
    canvas: {
      light: "canvasLight",
      dark: "canvasDark",
    },
    body: {
      light: "bodyLight",
      dark: "bodyDark",
    },
    bar: {
      light: "gray.200",
      dark: "gray.700",
    },
  };

  return (
    <HStack
      aspectRatio={4 / 3}
      w={"full"}
      rounded={radii.component}
      shadow={"sm"}
      overflow={"clip"}
      {...restProps}
    >
      <VStack flex={1} gap={2} p={2} bg={palette.body[colorMode]}>
        <PreviewBar bg={palette.bar[colorMode]} w={"50%"} mx={"auto"} mb={1} />
        <PreviewBar bg={palette.bar[colorMode]} />
        <PreviewBar bg={palette.bar[colorMode]} />
        <PreviewBar bg={palette.bar[colorMode]} />
      </VStack>

      <VStack flex={2} gap={2} px={4} py={2} bg={palette.canvas[colorMode]}>
        <PreviewBar bg={palette.bar[colorMode]} w={"40%"} mx={"auto"} mb={1} />
      </VStack>
    </HStack>
  );
};

const ColorModeSection = () => {
  // Stores
  const radii = useThemeRadii();

  // Hooks
  const { colorMode, setColorMode } = useColorMode();

  // States
  const [adaptiveDarkMode, setAdaptiveDarkMode] = useState<boolean>(false);

  return (
    <Container.Root w={"full"} gap={2}>
      <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"} mx={4}>
        {t["settings.appearance.color_mode.title"]()}
      </P>

      <Container.Body p={0}>
        <HStack justify={"center"} gap={4} p={4}>
          <ColorModeToggleTrigger mode={"light"}>
            <VStack
              align={"center"}
              gap={2}
              w={"full"}
              maxW={"200px"}
              p={3}
              rounded={radii.component}
              cursor={"pointer"}
              transition={"200ms"}
              _hover={{ bg: "bg.muted" }}
            >
              <DisplaySkeleton colorMode={"light"} />

              <VStack align={"center"} gap={2}>
                <P textAlign={"center"}>
                  {t["settings.appearance.color_mode.light"]()}
                </P>

                <RadioIndicator checked={colorMode === "light"} />
              </VStack>
            </VStack>
          </ColorModeToggleTrigger>

          <ColorModeToggleTrigger mode={"dark"}>
            <VStack
              align={"center"}
              gap={2}
              w={"full"}
              maxW={"200px"}
              p={3}
              rounded={radii.component}
              cursor={"pointer"}
              transition={"200ms"}
              _hover={{ bg: "bg.muted" }}
            >
              <DisplaySkeleton colorMode={"dark"} />

              <VStack align={"center"} gap={2}>
                <P textAlign={"center"}>
                  {t["settings.appearance.color_mode.dark"]()}
                </P>

                <RadioIndicator checked={colorMode === "dark"} />
              </VStack>
            </VStack>
          </ColorModeToggleTrigger>
        </HStack>

        <Separator borderColor={"bg.canvas"} />

        <Switch.Root
          w={"full"}
          justifyContent={"space-between"}
          gap={4}
          p={4}
          cursor={"pointer"}
          checked={adaptiveDarkMode}
          onCheckedChange={(e) => setAdaptiveDarkMode(e.checked)}
        >
          <VStack gap={1}>
            <P fontWeight={"medium"}>
              {t["settings.appearance.color_mode.adaptive_title"]()}
            </P>

            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.appearance.color_mode.adaptive_description"]()}
            </P>
          </VStack>

          <Switch.Control />
        </Switch.Root>

        <Separator borderColor={"bg.canvas"} />

        <HStack
          justify={"space-between"}
          align={"center"}
          gap={4}
          p={4}
          w={"full"}
        >
          <VStack gap={1}>
            <P fontWeight={"medium"}>
              {t["settings.appearance.color_mode.reset_title"]()}
            </P>

            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.appearance.color_mode.reset_description"]()}
            </P>
          </VStack>

          <Button
            variant={"outline"}
            w={"fit"}
            onClick={() => {
              const systemMode = window.matchMedia(
                "(prefers-color-scheme: dark)",
              ).matches
                ? "dark"
                : "light";
              setColorMode(systemMode);
              toast.info(t["settings.appearance.color_mode.reset_toast"]());
            }}
          >
            {t["action.reset"]()}
          </Button>
        </HStack>
      </Container.Body>
    </Container.Root>
  );
};

const ThemePaletteSection = () => {
  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeColorPalette();
  const ambienceColor = useThemeAmbience();
  const setTheme = useSetTheme();

  // States
  const [prevStoreAmbience, setPrevStoreAmbience] = useState(ambienceColor);
  const [optimisticAmbience, setOptimisticAmbience] = useState(ambienceColor);

  if (ambienceColor !== prevStoreAmbience) {
    setPrevStoreAmbience(ambienceColor);
    setOptimisticAmbience(ambienceColor);
  }

  return (
    <Container.Root w={"full"} gap={2}>
      <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"} mx={4}>
        {t["settings.appearance.theme_palette.title"]()}
      </P>

      <Container.Body p={0}>
        <VStack w={"full"}>
          <HScrollContainer showScrollButtons w={"full"}>
            <Box w={"max"} p={4}>
              <HStack rounded={radii.component} overflow={"clip"}>
                {COLOR_PALETTES_LIST.map((color, index) => {
                  const isSelected = color.palette === colorPalette;
                  const isNeutral = color.palette === "neutral";

                  return (
                    <Tooltip
                      key={`${color.palette}-${index}`}
                      content={color.label}
                    >
                      <Center
                        minW={"40px"}
                        aspectRatio={1}
                        p={2}
                        bg={color.primaryHex}
                        cursor={"pointer"}
                        overflow={"clip"}
                        pos={"relative"}
                        onClick={() => {
                          startTransition(() => {
                            setTheme({
                              colorPalette: color.palette,
                              primaryColor: isNeutral
                                ? "ibody"
                                : `${color.palette}.solid`,
                              primaryColorHex: color.primaryHex,
                            });
                          });
                        }}
                      >
                        {isSelected && (
                          <Box
                            boxSize={"18px"}
                            rounded={"full"}
                            borderWidth={"5px"}
                            borderColor={"white"}
                            bg={"transparent"}
                            flexShrink={0}
                          />
                        )}
                      </Center>
                    </Tooltip>
                  );
                })}
              </HStack>
            </Box>
          </HScrollContainer>

          <Box px={4} pb={4}>
            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.appearance.theme_palette.description"]()}
            </P>
          </Box>
        </VStack>

        <Separator borderColor={"bg.canvas"} />

        <Switch.Root
          w={"full"}
          justifyContent={"space-between"}
          gap={4}
          p={4}
          cursor={"pointer"}
          checked={optimisticAmbience}
          onCheckedChange={(e) => {
            setOptimisticAmbience(e.checked);
            startTransition(() => {
              setTheme({ ambienceColor: e.checked });
            });
          }}
        >
          <VStack gap={1}>
            <P fontWeight={"medium"}>
              {t["settings.appearance.theme_palette.ambience_title"]()}
            </P>

            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.appearance.theme_palette.ambience_description"]()}
            </P>
          </VStack>

          <Switch.Control />
        </Switch.Root>
      </Container.Body>
    </Container.Root>
  );
};

const RoundedSection = () => {
  // Stores
  const radii = useThemeRadii();
  const setTheme = useSetTheme();

  return (
    <Container.Root w={"full"} gap={2}>
      <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"} mx={4}>
        {t["settings.appearance.rounded.title"]()}
      </P>

      <Container.Body p={2}>
        <Grid
          templateColumns={"repeat(auto-fill, minmax(140px, 1fr))"}
          gapX={1}
          gapY={3}
        >
          {ROUNDED_PRESETS_LIST.map((preset, index) => {
            const isSelected = preset.label === radii.label;

            return (
              <VStack
                key={`${preset.label}-${index}`}
                gap={2}
                p={3}
                rounded={radii.component}
                cursor={"pointer"}
                transition={"200ms"}
                _hover={{ bg: "bg.subtle" }}
                onClick={() => {
                  startTransition(() => {
                    setTheme({
                      radii: {
                        label: preset.label,
                        component: preset.component,
                        container: preset.container,
                      },
                    });
                  });
                }}
              >
                <VStack
                  gap={2}
                  aspectRatio={3 / 4}
                  p={2}
                  rounded={preset.container}
                  border={"1px solid"}
                  borderColor={"border.emphasized"}
                  pos={"relative"}
                >
                  <HStack align={"center"} gap={2} pl={1}>
                    <PreviewBar w={"40%"} />
                    <Box
                      w={"22px"}
                      h={"22px"}
                      rounded={"full"}
                      bg={"bg.muted"}
                      border={"1px solid"}
                      borderColor={"border.muted"}
                      ml={"auto"}
                    />
                  </HStack>

                  <Box
                    flex={1}
                    rounded={preset.component}
                    border={"1px solid"}
                    borderColor={"border.muted"}
                    bg={"bg.muted"}
                  />

                  <HStack gap={2} justify={"end"}>
                    <Box
                      w={"30%"}
                      h={"26px"}
                      rounded={preset.component}
                      border={"1px solid"}
                      borderColor={"border.muted"}
                      bg={"bg.muted"}
                    />

                    <Box
                      w={"30%"}
                      h={"26px"}
                      rounded={preset.component}
                      border={"1px solid"}
                      borderColor={"border.muted"}
                      bg={"bg.muted"}
                    />
                  </HStack>
                </VStack>

                <VStack align={"center"} gap={2}>
                  <P textAlign={"center"}>{preset.label}</P>
                  <RadioIndicator checked={isSelected} />
                </VStack>
              </VStack>
            );
          })}
        </Grid>
      </Container.Body>
    </Container.Root>
  );
};

const EffectsSection = () => {
  // Stores
  const animationsEnabled = useThemeAnimationsEnabled();
  const blurEffectsEnabled = useThemeBlurEffectsEnabled();
  const setTheme = useSetTheme();

  return (
    <Container.Root w={"full"} gap={2}>
      <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"} mx={4}>
        {t["settings.appearance.effects.title"]()}
      </P>

      <Container.Body p={0}>
        <Switch.Root
          w={"full"}
          justifyContent={"space-between"}
          gap={4}
          p={4}
          cursor={"pointer"}
          checked={animationsEnabled}
          onCheckedChange={(e) => {
            setTheme({ animationsEnabled: e.checked });
          }}
        >
          <VStack gap={1}>
            <P fontWeight={"medium"}>
              {t["settings.appearance.effects.animations_title"]()}
            </P>

            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.appearance.effects.animations_description"]()}
            </P>
          </VStack>

          <Switch.Control />
        </Switch.Root>

        <Separator borderColor={"bg.canvas"} />

        <Switch.Root
          w={"full"}
          justifyContent={"space-between"}
          gap={4}
          p={4}
          cursor={"pointer"}
          checked={blurEffectsEnabled}
          onCheckedChange={(e) => {
            setTheme({ blurEffectsEnabled: e.checked });
          }}
        >
          <VStack gap={1}>
            <P fontWeight={"medium"}>
              {t["settings.appearance.effects.blur_title"]()}
            </P>

            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.appearance.effects.blur_description"]()}
            </P>
          </VStack>

          <Switch.Control />
        </Switch.Root>
      </Container.Body>
    </Container.Root>
  );
};

const ConstrainedContainerSection = () => {
  // Stores
  const { layout, setMaxW, resetLayout } = useLayoutStore();

  // Derived Values
  const parsedMaxW = Number.parseInt(String(layout.maxW), 10) || 720;

  return (
    <Container.Root w={"full"} gap={2}>
      <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"} mx={4}>
        {t["settings.appearance.constrained_container.title"]()}
      </P>

      <Container.Body p={0}>
        <HStack
          justify={"space-between"}
          align={"center"}
          gap={4}
          p={4}
          w={"full"}
        >
          <VStack gap={1}>
            <P fontWeight={"medium"}>
              {t["settings.appearance.constrained_container.max_w_title"]()}
            </P>

            <P fontSize={"sm"} color={"fg.subtle"}>
              {t[
                "settings.appearance.constrained_container.max_w_description"
              ]()}
            </P>
          </VStack>

          <NumberInput
            w={"140px"}
            min={720}
            max={1920}
            step={20}
            value={String(parsedMaxW)}
            onValueChange={(details) => {
              const nextNum = details.value;
              if (!Number.isNaN(nextNum) && nextNum >= 720) {
                setMaxW(`${nextNum}px`);
              }
            }}
          />
        </HStack>

        <Separator borderColor={"bg.canvas"} />

        <HStack
          justify={"space-between"}
          align={"center"}
          gap={4}
          p={4}
          w={"full"}
        >
          <VStack gap={1}>
            <P fontWeight={"medium"}>
              {t["settings.appearance.constrained_container.reset_title"]()}
            </P>

            <P fontSize={"sm"} color={"fg.subtle"}>
              {t["settings.appearance.constrained_container.reset_description"](
                {
                  maxW: DEFAULT_LAYOUT_CONFIG.maxW,
                },
              )}
            </P>
          </VStack>

          <Button variant={"outline"} w={"fit"} onClick={resetLayout}>
            {t["action.reset"]()}
          </Button>
        </HStack>
      </Container.Body>
    </Container.Root>
  );
};
