import { Emoji } from "@/design-system/components/emoji/emoji/emoji";
import { EmojiPoker } from "@/design-system/components/emoji/emoji/emoji.poker";
import type { EmojiVariant } from "@/design-system/components/emoji/emoji/emoji.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { COLOR_PALETTE_OPTIONS } from "@/design-system/constants/colors";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";
import { SparkleIcon } from "@phosphor-icons/react";

export const ICONS_DOCS: Record<string, ComponentDocSpec> = {
  emoji: {
    key: "emoji",
    title: "Emoji",
    category: "Feedback",
    description:
      "Komponen Emoji berpotongan (sliced SVG) dengan penyesuaian dinamis colorPalette (solid, emphasized, muted, subtle).",
    importPath:
      'import { EmojiSmile, EmojiHappy, EmojiAngry, EmojiCry, EmojiSurprised, EmojiThinking } from "@/design-system/components/emoji";',
    component: EmojiPoker,
    defaultProps: {
      variant: "poker",
      colorPalette: "neutral",
      boxSize: 80,
    },
    propsSpec: [
      {
        name: "variant",
        type: "EmojiVariant",
        defaultValue: "poker",
        description: "Varian sliced emoji SVG.",
        controlKind: "select",
        options: [
          "shout",
          "wicked",
          "angry",
          "funny",
          "speechless",
          "love",
          "cool",
          "laugh",
          "embarassed",
          "rollingEyes",
          "poker",
          "cry",
          "happy",
          "sulk",
          "thinking",
          "thumbUp",
          "scream",
          "surprised",
          "sad",
        ],
      },
      {
        name: "colorPalette",
        type: "string",
        defaultValue: "neutral",
        description:
          "Color palette theme (neutral, blue, red, teal, green, amber, purple, etc.).",
        controlKind: "select",
        options: COLOR_PALETTE_OPTIONS,
      },
      {
        name: "boxSize",
        type: "number",
        defaultValue: 24,
        description: "Box size emoji.",
        controlKind: "number",
      },
    ],
    generateCode: (props) => `<Emoji
  variant={"${String(props.variant || "poker")}"}
  boxSize={${Number(props.boxSize) || 24}}
  colorPalette={"${String(props.colorPalette || "neutral")}"}
/>`,
    renderPlayground: (props) => {
      const colorPalette = (props.colorPalette as string) || "neutral";
      const boxSize = (props.boxSize as number) || 24;
      const variant = (props.variant as EmojiVariant) || "poker";

      return (
        <Emoji
          variant={variant}
          boxSize={boxSize}
          colorPalette={colorPalette}
        />
      );
    },
  },

  app_icon: {
    key: "app_icon",
    title: "App Icon",
    category: "Icons",
    description:
      "Komponen ikon serbaguna pembungkus Phosphor, Lucide, & Tabler Icons dengan token saiz dan weight seragam.",
    importPath:
      'import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";',
    component: AppIcon,
    defaultProps: {
      size: "xl",
      color: "blue.fg",
    },
    propsSpec: [
      {
        name: "icon",
        type: "ComponentType",
        defaultValue: "PhosphorSparkleIcon",
        description:
          "Komponen SVG Icon dari Phosphor Icons, Lucide, atau Tabler Icons (wajib).",
      },
      {
        name: "size",
        type: '"xs" | "sm" | "md" | "lg" | "xl" | "2xl"',
        defaultValue: "xl",
        description: "Ukuran ikon.",
        controlKind: "select",
        options: ["xs", "sm", "md", "lg", "xl", "2xl"],
      },
      {
        name: "color",
        type: "string",
        defaultValue: "blue.fg",
        description:
          "Warna token teks/ikon (contoh: blue.fg, fg.muted, red.solid).",
        controlKind: "select",
        options: [
          "blue.fg",
          "green.fg",
          "red.fg",
          "orange.fg",
          "purple.fg",
          "fg",
          "fg.muted",
          "fg.subtle",
        ],
      },
      {
        name: "weight",
        type: '"thin" | "light" | "regular" | "bold" | "fill" | "duotone"',
        defaultValue: "regular",
        description: "Ketebalan/varian ikon khusus Phosphor Icons.",
      },
    ],
    renderPlayground: (props) => {
      const selectedColor = (props.color as string) || "blue.fg";
      const selectedSize = (props.size as "xl") || "xl";

      return (
        <HStack gap={6}>
          <VStack gap={1} align={"center"}>
            <AppIcon
              icon={SparkleIcon}
              weight={"regular"}
              size={selectedSize}
              color={selectedColor}
            />

            <P fontSize={"xs"} color={"fg.muted"}>
              {"regular"}
            </P>
          </VStack>

          <VStack gap={1} align={"center"}>
            <AppIcon
              icon={SparkleIcon}
              weight={"fill"}
              size={selectedSize}
              color={selectedColor}
            />

            <P fontSize={"xs"} color={"fg.muted"}>
              {"fill"}
            </P>
          </VStack>

          <VStack gap={1} align={"center"}>
            <AppIcon
              icon={SparkleIcon}
              weight={"duotone"}
              size={selectedSize}
              color={selectedColor}
            />

            <P fontSize={"xs"} color={"fg.muted"}>
              {"duotone"}
            </P>
          </VStack>
        </HStack>
      );
    },
  },
};
