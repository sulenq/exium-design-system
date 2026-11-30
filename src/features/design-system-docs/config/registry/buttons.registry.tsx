import { BackButton } from "@/design-system/components/button/back-button/back-button";
import { ButtonGroup } from "@/design-system/components/button/button-group/button-group";
import { Button } from "@/design-system/components/button/button/button";
import {
  CloseButton,
  HeaderCloseButton,
} from "@/design-system/components/button/close-button/close-button";
import { ColorModeToggleButton, ColorModeToggleTrigger } from "@/design-system/components/button/color-mode/color-mode";
import { Clipboard } from "@/design-system/components/data-display/clipboard/clipboard";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { DownloadTrigger } from "@/design-system/components/utilities/download-trigger/download-trigger";
import { COLOR_PALETTE_OPTIONS } from "@/design-system/constants/colors";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";
import { SparkleIcon } from "@phosphor-icons/react";

export const BUTTONS_DOCS: Record<string, ComponentDocSpec> = {
  back_button: {
    key: "back_button",
    title: "BackButton",
    category: "Buttons",
    description:
      "Tombol kembali ke halaman sebelumnya lewat history browser. Default berupa IconButton dengan tooltip; set `isIconButton={false}` untuk tombol berlabel.",
    importPath:
      'import { BackButton } from "@/design-system/components/button/back-button/back-button";',
    component: BackButton,
    defaultProps: { isIconButton: true, preventNativeBack: true },
    propsSpec: [
      {
        name: "isIconButton",
        type: "boolean",
        defaultValue: true,
        description:
          "Tampilkan sebagai IconButton (dengan tooltip) atau Button berlabel.",
        controlKind: "boolean",
      },
      {
        name: "preventNativeBack",
        type: "boolean",
        defaultValue: false,
        description:
          "Jangan panggil `history.back()`; pakai saat navigasi ditangani sendiri lewat `onClick`. Di demo ini aktif supaya halaman docs tidak berpindah.",
        controlKind: "boolean",
      },
      {
        name: "icon",
        type: "ComponentType",
        description: "Ganti ikon panah default.",
      },
    ],
    generateCode: (props) => {
      const iconProp =
        props.isIconButton === false ? " isIconButton={false}" : "";
      const preventProp = props.preventNativeBack
        ? " preventNativeBack={true}"
        : "";
      return `<BackButton${iconProp}${preventProp} />`;
    },
    renderPlayground: (props) => (
      <BackButton
        isIconButton={Boolean(props.isIconButton)}
        preventNativeBack={Boolean(props.preventNativeBack)}
      />
    ),
  },

  color_mode: {
    key: "color_mode",
    title: "ColorMode",
    category: "Buttons",
    description:
      "ColorModeToggleButton mengganti mode terang dan gelap. ColorModeToggleTrigger membungkus elemen apa pun (misalnya item menu) agar berfungsi sebagai toggle.",
    importPath:
      'import { ColorModeToggleButton, ColorModeToggleTrigger } from "@/design-system/components/button/color-mode/color-mode";',
    component: ColorModeToggleButton,
    defaultProps: {},
    propsSpec: [
      {
        name: "...IconButtonProps",
        type: "IconButtonProps",
        description: "ColorModeToggleButton menerima semua props IconButton.",
      },
    ],
    generateCode: () => `<HStack gap={3}>
    <ColorModeToggleButton />
    <ColorModeToggleTrigger>
      <Button variant={"outline"}>{"Ganti tema"}</Button>
    </ColorModeToggleTrigger>
  </HStack>`,
    renderPlayground: () => (
      <HStack gap={3}>
        <ColorModeToggleButton />
        <ColorModeToggleTrigger>
          <Button variant={"outline"}>{"Ganti tema"}</Button>
        </ColorModeToggleTrigger>
      </HStack>
    ),
  },

  download_trigger: {
    key: "download_trigger",
    title: "DownloadTrigger",
    category: "Utilities",
    description:
      "Mengunduh data dari memori (string, Blob, atau fungsi async) sebagai file saat child-nya diklik, tanpa membuat URL atau anchor sendiri.",
    importPath:
      'import { DownloadTrigger } from "@/design-system/components/utilities/download-trigger/download-trigger";',
    component: DownloadTrigger,
    defaultProps: { fileName: "data-ternak.csv" },
    propsSpec: [
      {
        name: "data",
        type: "string | Blob | (() => Promise<string | Blob>)",
        required: true,
        description:
          "Isi file. Fungsi async dipanggil saat diklik, cocok untuk ekspor dari API.",
      },
      {
        name: "fileName",
        type: "string",
        required: true,
        defaultValue: "data-ternak.csv",
        description: "Nama file hasil unduhan.",
        controlKind: "text",
      },
      {
        name: "mimeType",
        type: "string",
        required: true,
        description: "MIME type file, misalnya `text/csv`.",
      },
    ],
    generateCode: (props) => `<DownloadTrigger
    data={"eartag,jenis,berat_kg\\nTQ-0001,Sapi,412\\nTQ-0002,Kambing,38\\n"}
    fileName={"${String(props.fileName || "data-ternak.csv")}"}
    mimeType={"text/csv"}
  >
    <Button variant={"outline"}>{"Unduh CSV"}</Button>
  </DownloadTrigger>`,
    renderPlayground: (props) => (
      <DownloadTrigger
        data={
          "eartag,jenis,berat_kg\\nTQ-0001,Sapi,412\\nTQ-0002,Kambing,38\\n"
        }
        fileName={String(props.fileName || "data-ternak.csv")}
        mimeType={"text/csv"}
      >
        <Button variant={"outline"}>{"Unduh CSV"}</Button>
      </DownloadTrigger>
    ),
  },

  button: {
    key: "button",
    title: "Button",
    category: "Buttons",
    description:
      "Komponen interaktif utama untuk aksi pengguna dengan variasi saiz, gaya, dan status loading.",
    importPath:
      'import { Button } from "@/design-system/components/button/button/button";\nimport { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";',
    component: Button,
    defaultProps: {
      iconPlacement: "none",
      size: "md",
      colorPalette: "blue",
      loading: false,
      disabled: false,
      bouncy: false,
    },
    propsSpec: [
      {
        name: "iconPlacement",
        type: '"none" | "start" | "end"',
        defaultValue: "none",
        description: "Komposisi ikon di dalam children tombol (awal / akhir).",
        controlKind: "select",
        options: ["none", "start", "end"],
      },
      {
        name: "size",
        type: '"xs" | "sm" | "md" | "lg" | "xl"',
        defaultValue: "md",
        description: "Ukuran button.",
        controlKind: "select",
        options: ["xs", "sm", "md", "lg", "xl"],
      },
      {
        name: "colorPalette",
        type: "string",
        defaultValue: "blue",
        description: "Skema warna UI komponen.",
        controlKind: "select",
        options: COLOR_PALETTE_OPTIONS,
      },
      {
        name: "loading",
        type: "boolean",
        defaultValue: false,
        description: "Menunjukkan status pemuatan (spinner).",
        controlKind: "boolean",
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: false,
        description: "Menonaktifkan interaksi button.",
        controlKind: "boolean",
      },
      {
        name: "bouncy",
        type: "boolean",
        defaultValue: false,
        description:
          "Mengaktifkan efek bounce drag saat tombol ditekan dan digeser.",
        controlKind: "boolean",
      },
    ],
    generateCode: (props) => {
      const sizeProp =
        props.size && props.size !== "md" ? ` size={"${props.size}"}` : "";
      const colorProp =
        props.colorPalette && props.colorPalette !== "blue"
          ? ` colorPalette={"${props.colorPalette}"}`
          : "";
      const loadingProp = props.loading ? " loading={true}" : "";
      const disabledProp = props.disabled ? " disabled={true}" : "";
      const bouncyProp = props.bouncy ? " bouncy={true}" : "";
      const iconPlacement = (props.iconPlacement as string) || "none";

      if (iconPlacement === "start") {
        return `<Button variant={"solid"}${sizeProp}${colorProp}${loadingProp}${disabledProp}${bouncyProp}>\n  <AppIcon icon={SparkleIcon} />\n  {"Button"}\n</Button>`;
      }
      if (iconPlacement === "end") {
        return `<Button variant={"solid"}${sizeProp}${colorProp}${loadingProp}${disabledProp}${bouncyProp}>\n  {"Button"}\n  <AppIcon icon={SparkleIcon} />\n</Button>`;
      }
      return `<Button variant={"solid"}${sizeProp}${colorProp}${loadingProp}${disabledProp}${bouncyProp}>\n  {"Button"}\n</Button>`;
    },
    renderPlayground: (props) => {
      const variants = [
        "solid",
        "subtle",
        "outline",
        "ghost",
        "glass",
        "frosted",
        "blend",
      ] as const;
      const iconPlacement = (props.iconPlacement as string) || "none";

      const renderChildren = (variantLabel: string) => {
        if (iconPlacement === "start") {
          return (
            <>
              <AppIcon icon={SparkleIcon} />
              {variantLabel}
            </>
          );
        }
        if (iconPlacement === "end") {
          return (
            <>
              {variantLabel}
              <AppIcon icon={SparkleIcon} />
            </>
          );
        }
        return variantLabel;
      };

      return (
        <HStack gap={3} wrap={"wrap"} justify={"center"}>
          {variants.map((variant) => (
            <Button
              key={variant}
              variant={variant}
              size={(props.size as "xs" | "sm" | "md" | "lg" | "xl") || "md"}
              colorPalette={String(props.colorPalette || "blue")}
              loading={Boolean(props.loading)}
              disabled={Boolean(props.disabled)}
              bouncy={Boolean(props.bouncy)}
            >
              {renderChildren(variant)}
            </Button>
          ))}
        </HStack>
      );
    },
  },

  button_group: {
    key: "button_group",
    title: "ButtonGroup",
    category: "Buttons",
    description: "Membungkus sekumpulan Button agar menyatu secara visual.",
    importPath:
      'import { ButtonGroup } from "@/design-system/components/button/button-group/button-group";\nimport { Button } from "@/design-system/components/button/button/button";',
    component: ButtonGroup,
    defaultProps: {
      attached: true,
      size: "md",
    },
    propsSpec: [
      {
        name: "attached",
        type: "boolean",
        defaultValue: true,
        description: "Menyatukan border sudut tombol yang berdekatan.",
        controlKind: "boolean",
      },
      {
        name: "size",
        type: '"xs" | "sm" | "md" | "lg"',
        defaultValue: "md",
        description: "Ukuran untuk semua tombol di dalam grup.",
        controlKind: "select",
        options: ["xs", "sm", "md", "lg"],
      },
    ],
    generateCode: (props) => {
      const sizeProp =
        props.size && props.size !== "md" ? ` size={"${props.size}"}` : "";
      const attachedProp =
        props.attached === false ? ` attached={false}` : " attached={true}";
      return `<ButtonGroup${attachedProp}${sizeProp}>\n  <Button variant={"outline"}>{"First"}</Button>\n  <Button variant={"outline"}>{"Second"}</Button>\n  <Button variant={"outline"}>{"Third"}</Button>\n</ButtonGroup>`;
    },
    renderPlayground: (props) => (
      <ButtonGroup
        attached={Boolean(props.attached)}
        size={(props.size as "xs" | "sm" | "md" | "lg") || "md"}
      >
        <Button variant={"outline"}>First</Button>
        <Button variant={"outline"}>Second</Button>
        <Button variant={"outline"}>Third</Button>
      </ButtonGroup>
    ),
  },

  clipboard: {
    key: "clipboard",
    title: "Clipboard",
    category: "Buttons",
    description:
      "Komponen aksi salin teks satu klik ke papan klip dengan status umpan balik instan.",
    importPath:
      'import { Clipboard } from "@/design-system/components/data-display/clipboard/clipboard";',
    component: Clipboard.Root,
    defaultProps: {
      value: "https://exium.id",
      timeout: 2000,
    },
    propsSpec: [
      {
        name: "value",
        type: "string",
        defaultValue: "https://exium.id",
        required: true,
        description: "Nilai string yang akan disalin (wajib).",
        controlKind: "text",
      },
      {
        name: "timeout",
        type: "number",
        defaultValue: 2000,
        description: "Durasi status tersalin aktif dalam milidetik.",
        controlKind: "number",
      },
    ],
    generateCode: (props) => {
      const val = String(props.value || "https://exium.id");
      const timeout = Number(props.timeout) || 2000;
      const timeoutProp = timeout !== 2000 ? ` timeout={${timeout}}` : "";
      return `<Clipboard.Root value={"${val}"}${timeoutProp}>\n  <HStack gap={2}>\n    <Clipboard.Input />\n    <Clipboard.Trigger asChild>\n      <Button size={"sm"} variant={"outline"}>\n        <Clipboard.Indicator />\n        <Clipboard.CopyText />\n      </Button>\n    </Clipboard.Trigger>\n  </HStack>\n</Clipboard.Root>`;
    },
    renderPlayground: (props) => (
      <Clipboard.Root
        value={String(props.value || "https://exium.id")}
        timeout={Number(props.timeout) || 2000}
      >
        <HStack gap={2}>
          <Clipboard.Input />
          <Clipboard.Trigger asChild>
            <Button size={"sm"} variant={"outline"}>
              <Clipboard.Indicator />
              <Clipboard.CopyText />
            </Button>
          </Clipboard.Trigger>
        </HStack>
      </Clipboard.Root>
    ),
  },

  close_button: {
    key: "close_button",
    title: "CloseButton",
    category: "Buttons",
    description:
      "Tombol tutup untuk overlay dan notifikasi. Di layar sentuh, hit area otomatis minimal 48 × 48 px tanpa mengubah ukuran visual.",
    importPath:
      'import { CloseButton } from "@/design-system/components/button/close-button/close-button";',
    component: CloseButton,
    defaultProps: { size: "md" },
    propsSpec: [
      {
        name: "size",
        type: "string",
        defaultValue: "md",
        description: "Ukuran visual tombol.",
        controlKind: "select",
        options: ["2xs", "xs", "sm", "md", "lg"],
      },
      {
        name: "aria-label",
        type: "string",
        description: "Label untuk screen reader; default dari i18n.",
      },
    ],
    generateCode: (props) =>
      `<CloseButton size={"${String(props.size || "md")}"} />`,
    renderPlayground: (props) => (
      <CloseButton size={(props.size as "md") || "md"} />
    ),
  },

  header_close_button: {
    key: "header_close_button",
    title: "HeaderCloseButton",
    category: "Buttons",
    description:
      "Varian CloseButton berukuran ringkas (`2xs`, bulat, `subtle`) khusus untuk header overlay, drawer, atau modal.",
    importPath:
      'import { HeaderCloseButton } from "@/design-system/components/button/close-button/close-button";',
    component: HeaderCloseButton,
    defaultProps: {},
    propsSpec: [
      {
        name: "aria-label",
        type: "string",
        description: "Label untuk screen reader.",
      },
      {
        name: "...IconButtonProps",
        type: "IconButtonProps",
        description: "Menerima seluruh props IconButton.",
      },
    ],
    generateCode: () => `<HeaderContainer position={"relative"} justify={"flex-end"}>
  <Heading
    size={"sm"}
    position={"absolute"}
    left={"50%"}
    transform={"translateX(-50%)"}
  >
    {"Judul Header"}
  </Heading>
  <HeaderCloseButton aria-label={"Tutup"} />
</HeaderContainer>`,
    renderPlayground: () => (
      <Box
        w={"full"}
        maxW={"420px"}
        border={"1px solid"}
        borderColor={"border.subtle"}
        rounded={"md"}
        bg={"bg.panel"}
      >
        <HeaderContainer position={"relative"} justify={"flex-end"}>
          <Heading
            size={"sm"}
            position={"absolute"}
            left={"50%"}
            transform={"translateX(-50%)"}
          >
            {"Judul Header"}
          </Heading>
          <HeaderCloseButton aria-label={"Tutup"} />
        </HeaderContainer>
      </Box>
    ),
  },
};
