import { CodeScanner } from "@/design-system/components/media/code-scanner/code-scanner";
import type { QrScanResult } from "@/design-system/components/media/code-scanner/code-scanner.type";
import { P } from "@/design-system/components/typography/p/p";
import { Logo } from "@/design-system/components/branding/logo/logo";
import { Field } from "@/design-system/components/input/field/field";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Avatar } from "@/design-system/components/media/avatar/avatar";
import { CameraCapture } from "@/design-system/components/media/camera-capture/camera-capture";
import type {
  CameraFrameVariant,
  CapturedMedia,
} from "@/design-system/components/media/camera-capture/camera-capture.type";
import { QrCode } from "@/design-system/components/media/qr-code/qr-code";
import type {
  QrCodeErrorCorrection,
  QrCodeSize,
} from "@/design-system/components/media/qr-code/qr-code.type";
import { Image } from "@/design-system/components/media/image/image";
import { ImageViewer } from "@/design-system/components/media/image-viewer/image-viewer";
import { VideoPlayer } from "@/design-system/components/media/video-player/video-player";
import { VideoViewer } from "@/design-system/components/media/video-viewer/video-viewer";
import { COLOR_PALETTE_OPTIONS } from "@/design-system/constants/colors";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";
import { useState } from "react";

const CameraCaptureDemo = (props: {
  frameVariant: CameraFrameVariant;
  accept: "image" | "video" | "both";
  multiple: boolean;
  watermark: boolean;
}) => {
  // Props
  const { frameVariant, accept, multiple, watermark } = props;

  // States
  const [items, setItems] = useState<CapturedMedia[]>([]);

  return (
    <VStack w={"full"} maxW={"420px"} gap={2} align={"stretch"}>
      <Field
        label={"Foto dokumen"}
        helperText={"Kamera dibuka langsung, tanpa galeri"}
      >
        <CameraCapture
          modalKey={"docs-camera-capture"}
          value={items}
          onChange={setItems}
          frameVariant={frameVariant}
          accept={accept}
          multiple={multiple}
          withLocation={watermark}
          withHash={true}
          watermark={
            watermark
              ? {
                  label: "EXIUM",
                  timestamp: true,
                  location: true,
                  position: "bottom-left",
                }
              : false
          }
        />
      </Field>
    </VStack>
  );
};

export const MEDIA_DOCS: Record<string, ComponentDocSpec> = {
  qr_code: {
    key: "qr_code",
    title: "QR Code",
    category: "Media",
    description:
      "Kode QR dari teks atau URL. Selalu dirender gelap di atas putih agar tetap terbaca pemindai pada dark mode.",
    importPath:
      'import { QrCode } from "@/design-system/components/media/qr-code/qr-code";',
    component: QrCode,
    defaultProps: {
      value: "https://exium-docs.vercel.app",
      size: "md",
      variant: "square",
      shape: "square",
      errorCorrection: "M",
      withLogo: false,
      colorPalette: "blue",
      downloadable: false,
    },
    propsSpec: [
      {
        name: "value",
        type: "string",
        required: true,
        defaultValue: undefined,
        description: "Teks atau URL yang dikodekan.",
        controlKind: "text",
      },
      {
        name: "size",
        type: '"2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl"',
        defaultValue: "md",
        description: "Ukuran kode QR.",
        controlKind: "select",
        options: ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"],
      },
      {
        name: "variant",
        type: '"square" | "circle"',
        defaultValue: "square",
        description: "Bentuk container QR Code.",
        controlKind: "select",
        options: ["square", "circle"],
      },
      {
        name: "shape",
        type: '"square" | "circle"',
        defaultValue: "square",
        description: "Bentuk titik modul di dalam QR Code.",
        controlKind: "select",
        options: ["square", "circle"],
      },
      {
        name: "withLogo",
        type: "boolean",
        defaultValue: false,
        description: "Tampilkan logo Exium di bagian tengah kode QR.",
        controlKind: "boolean",
      },
      {
        name: "errorCorrection",
        type: '"L" | "M" | "Q" | "H"',
        defaultValue: "M",
        description:
          "Tingkat koreksi error (L 7%, M 15%, Q 25%, H 30%). Otomatis H bila overlay dipakai.",
        controlKind: "select",
        options: ["L", "M", "Q", "H"],
      },
      {
        name: "overlay",
        type: "ReactNode",
        defaultValue: undefined,
        description: "Elemen kecil di tengah kode, misalnya logo.",
      },
      {
        name: "colorPalette",
        type: "string",
        defaultValue: "blue",
        description: "Skema warna kode QR dan logo.",
        controlKind: "select",
        options: COLOR_PALETTE_OPTIONS,
      },
      {
        name: "downloadable",
        type: "boolean",
        defaultValue: false,
        description: "Menampilkan tombol unduh PNG di bawah kode.",
      },
      {
        name: "downloadFileName",
        type: "string",
        defaultValue: "qr-code.png",
        description: "Nama file hasil unduhan.",
      },
    ],
    generateCode: (props) => {
      const val = props.value
        ? ` value={"${props.value}"}`
        : ' value={"https://exium-docs.vercel.app"}';
      const sz =
        props.size && props.size !== "md" ? ` size={"${props.size}"}` : "";
      const dl = props.downloadable ? ` downloadable={true}` : "";
      const clr = `${String(props.colorPalette || "blue")}.solid`;
      if (props.withLogo) {
        return `<QrCode${val}${sz}${dl}\n  color={"${clr}"}\n  overlay={<Logo boxSize={7} color={"${clr}"} />}\n/>`;
      }
      return `<QrCode${val}${sz}${dl} color={"${clr}"} />`;
    },
    renderPlayground: (props) => (
      <QrCode
        value={String(props.value || "https://exium-docs.vercel.app")}
        size={(props.size as QrCodeSize) || "md"}
        variant={(props.variant as "square" | "circle") || "square"}
        shape={(props.shape as "square" | "circle") || "square"}
        errorCorrection={
          (props.errorCorrection as QrCodeErrorCorrection) || "M"
        }
        colorPalette={String(props.colorPalette || "blue")}
        color={`${String(props.colorPalette || "blue")}.solid`}
        overlay={
          props.withLogo ? (
            <Logo
              boxSize={25}
              colorPalette={String(props.colorPalette || "blue")}
              color={`${String(props.colorPalette || "blue")}.solid`}
            />
          ) : undefined
        }
        downloadable={Boolean(props.downloadable)}
      />
    ),
  },

  avatar: {
    key: "avatar",
    title: "Avatar",
    category: "Media",
    description:
      "Gambar profil pengguna dengan fallback inisial nama otomatis dan status pemuatan.",
    importPath:
      'import { Avatar } from "@/design-system/components/media/avatar/avatar";',
    component: Avatar,
    defaultProps: {
      name: "Sulenq Jolitos",
      size: "lg",
      src: "",
      shape: "full",
    },
    propsSpec: [
      {
        name: "name",
        type: "string",
        defaultValue: undefined,
        description: "Nama pengguna untuk fallback inisial.",
        controlKind: "text",
      },
      {
        name: "size",
        type: '"xs" | "sm" | "md" | "lg" | "xl" | "2xl"',
        defaultValue: "lg",
        description: "Ukuran avatar.",
        controlKind: "select",
        options: ["xs", "sm", "md", "lg", "xl", "2xl"],
      },
      {
        name: "src",
        type: "string",
        defaultValue: undefined,
        description: "URL gambar foto profil pengguna.",
        controlKind: "text",
      },
      {
        name: "shape",
        type: '"square" | "rounded" | "full"',
        defaultValue: "full",
        description: "Bentuk bingkai avatar.",
        controlKind: "select",
        options: ["square", "rounded", "full"],
      },
      {
        name: "loading",
        type: '"eager" | "lazy"',
        defaultValue: "lazy",
        description: "Strategi pemuatan gambar.",
        controlKind: "select",
        options: ["eager", "lazy"],
      },
    ],
    renderPlayground: (props) => (
      <Avatar
        name={String(props.name || "Sulenq Jolitos")}
        size={(props.size as "lg") || "lg"}
        src={String(props.src || "")}
        shape={(props.shape as "square" | "rounded" | "full") || "full"}
      />
    ),
  },

  image: {
    key: "image",
    title: "Image",
    category: "Media",
    description:
      "Komponen gambar responsif dengan penanganan rasio aspek dan border rounded.",
    importPath:
      'import { Image } from "@/design-system/components/media/image/image";',
    component: Image,
    defaultProps: {
      src: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&q=80",
      alt: "Contoh Gambar",
      aspectRatio: 1.77,
      withSkeleton: true,
      objectFit: "cover",
    },
    propsSpec: [
      {
        name: "src",
        type: "string",
        defaultValue: undefined,
        required: true,
        description: "URL tautan sumber gambar (wajib).",
        controlKind: "text",
      },
      {
        name: "alt",
        type: "string",
        defaultValue: undefined,
        description: "Teks alternatif deskripsi gambar (wajib).",
        controlKind: "text",
      },
      {
        name: "aspectRatio",
        type: "number",
        defaultValue: 1.77,
        description: "Rasio aspek gambar (lebar / tinggi).",
        controlKind: "number",
      },
      {
        name: "withSkeleton",
        type: "boolean",
        defaultValue: true,
        description: "Tampilkan skeleton saat gambar dalam proses loading.",
        controlKind: "boolean",
      },
      {
        name: "objectFit",
        type: '"cover" | "contain" | "fill"',
        defaultValue: "cover",
        description: "Perilaku penyesuaian gambar dalam kontainer.",
        controlKind: "select",
        options: ["cover", "contain", "fill"],
      },
    ],
    renderPlayground: (props) => (
      <Image
        src={String(
          props.src ||
            "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&q=80",
        )}
        alt={String(props.alt || "Contoh Gambar")}
        aspectRatio={Number(props.aspectRatio) || 1.77}
        withSkeleton={Boolean(props.withSkeleton)}
        objectFit={(props.objectFit as "cover" | "contain" | "fill") || "cover"}
        w={"260px"}
        rounded={"lg"}
      />
    ),
  },

  camera_capture: {
    key: "camera_capture",
    title: "CameraCapture",
    category: "Media",
    description:
      "File input khusus kamera, tanpa galeri: kamera fullscreen dengan panduan `frameVariant`, foto dan video, ulangi atau hapus per item, lalu Selesai. Menutup kamera saat ada foto baru akan menanyakan dulu sebelum membuangnya. Opsional GPS dan hash SHA-256 untuk rule foto dipakai ulang. Butuh HTTPS dan izin kamera.",
    importPath:
      'import { CameraCapture } from "@/design-system/components/media/camera-capture/camera-capture";',
    component: CameraCapture,
    defaultProps: {
      frameVariant: "none",
      accept: "both",
      multiple: true,
      watermark: false,
    },
    propsSpec: [
      {
        name: "value / onChange",
        type: "CapturedMedia[]",
        description: "Controlled items.",
      },
      {
        name: "frameVariant",
        type: "CameraFrameVariant",
        controlKind: "select",
        options: [
          "none",
          "ktp",
          "selfie",
          "selfie-ktp",
          "document",
          "livestock",
          "scale",
        ],
        defaultValue: "none",
        description: "Panduan overlay di viewfinder.",
      },
      {
        name: "accept",
        type: '"image" | "video" | "both"',
        controlKind: "select",
        options: ["image", "video", "both"],
        defaultValue: "image",
        description: "Jenis media.",
      },
      {
        name: "multiple",
        type: "boolean",
        controlKind: "boolean",
        defaultValue: "false",
        description: "Izinkan lebih dari satu item.",
      },
      {
        name: "maxFiles / maxVideoDurationSec",
        type: "number",
        defaultValue: "10 / 15",
        description: "Batas jumlah dan durasi video.",
      },
      {
        name: "facingMode / allowSwitchCamera",
        type: "string / boolean",
        description: "Default dari frameVariant: selfie memakai kamera depan.",
      },
      {
        name: "compress",
        type: "{ maxWidth, quality }",
        defaultValue: "{ 1600, 0.8 }",
        description: "Kompresi foto.",
      },
      {
        name: "withLocation / withHash",
        type: "boolean",
        description: "GPS dan SHA-256 per item.",
      },
      {
        name: "watermark",
        type: "boolean | CameraWatermarkConfig",
        controlKind: "boolean",
        defaultValue: "false",
        description:
          "Burn watermark (label, timestamp, koordinat GPS, position) ke hasil foto. Mendukung boolean atau CameraWatermarkConfig.",
      },
      {
        name: "label / disabled / invalid",
        type: "string / boolean",
        description: "Membaca state invalid dan disabled dari Field.",
      },
    ],
    a11y: {
      role: "dialog",
      notes:
        'Kamera dibuka sebagai dialog modal; Escape menutup. Fokus pindah ke tombol shutter. Tiap item punya tombol Ulangi dan Hapus berlabel. Timer rekam memakai `role="timer"`.',
    },
    renderPlayground: (props) => (
      <CameraCaptureDemo
        frameVariant={(props.frameVariant as CameraFrameVariant) || "none"}
        accept={(props.accept as "both") || "both"}
        multiple={Boolean(props.multiple)}
        watermark={Boolean(props.watermark)}
      />
    ),
  },

  image_viewer: {
    key: "image_viewer",
    title: "ImageViewer",
    category: "Media",
    description:
      "Dialog fullscreen transparan untuk preview gambar dengan dukungan pinch-to-zoom & pan (touch 2 jari dan trackpad).",
    importPath:
      'import { ImageViewer } from "@/design-system/components/media/image-viewer/image-viewer";',
    component: ImageViewer,
    defaultProps: {
      title: "",
      alt: "Contoh Gambar",
    },
    propsSpec: [
      {
        name: "modalKey",
        type: "string",
        description: "Key unik untuk sinkronisasi URL overlay.",
      },
      {
        name: "src",
        type: "string",
        description: "URL gambar yang ditampilkan.",
      },
      {
        name: "alt",
        type: "string",
        controlKind: "text",
        defaultValue: "Contoh Gambar",
        description: "Teks alternatif gambar.",
      },
      {
        name: "title",
        type: "string",
        controlKind: "text",
        defaultValue: "",
        description: "Judul opsional di header dialog.",
      },
    ],
    renderPlayground: (props) => (
      <ImageViewer
        modalKey={"docs-image-viewer"}
        src={"https://picsum.photos/seed/exium-viewer/1200/800"}
        alt={String(props.alt || "Contoh Gambar")}
        title={props.title ? String(props.title) : undefined}
      >
        <Image
          src={"https://picsum.photos/seed/exium-viewer/400/260"}
          alt={String(props.alt || "Contoh Gambar")}
          w={"240px"}
          rounded={"lg"}
          cursor={"pointer"}
        />
      </ImageViewer>
    ),
  },

  video_viewer: {
    key: "video_viewer",
    title: "VideoViewer",
    category: "Media",
    description:
      "Dialog untuk memutar preview video dengan VideoPlayer dan kontrol fullscreen.",
    importPath:
      'import { VideoViewer } from "@/design-system/components/media/video-viewer/video-viewer";',
    component: VideoViewer,
    defaultProps: {
      title: "",
      autoPlay: true,
    },
    propsSpec: [
      {
        name: "modalKey",
        type: "string",
        description: "Key unik untuk sinkronisasi URL overlay.",
      },
      {
        name: "src",
        type: "string",
        description: "URL video yang diputar.",
      },
      {
        name: "title",
        type: "string",
        controlKind: "text",
        defaultValue: "",
        description: "Judul opsional di header dialog.",
      },
      {
        name: "autoPlay",
        type: "boolean",
        controlKind: "boolean",
        defaultValue: "true",
        description: "Otomatis putar saat dialog dibuka.",
      },
    ],
    renderPlayground: (props) => (
      <VideoViewer
        modalKey={"docs-video-viewer"}
        src={"/sample-video.mp4"}
        title={props.title ? String(props.title) : undefined}
        autoPlay={Boolean(props.autoPlay)}
      >
        <Image
          src={"/sample-video-thumb.jpg"}
          alt={"Preview Video"}
          w={"240px"}
          rounded={"lg"}
          cursor={"pointer"}
        />
      </VideoViewer>
    ),
  },

  video_player: {
    key: "video_player",
    title: "VideoPlayer",
    category: "Media",
    description:
      "Pemutar video HTML5 dengan custom controls (play/pause, seekbar, mute/volume, playback speed, dan fullscreen).",
    importPath:
      'import { VideoPlayer } from "@/design-system/components/media/video-player/video-player";',
    component: VideoPlayer,
    defaultProps: {
      controls: true,
      autoPlay: false,
      loop: false,
    },
    propsSpec: [
      {
        name: "src",
        type: "string",
        description: "URL sumber video.",
      },
      {
        name: "controls",
        type: "boolean",
        controlKind: "boolean",
        defaultValue: "true",
        description: "Tampilkan custom control bar.",
      },
      {
        name: "autoPlay",
        type: "boolean",
        controlKind: "boolean",
        defaultValue: "false",
        description: "Putar otomatis saat dimuat.",
      },
      {
        name: "loop",
        type: "boolean",
        controlKind: "boolean",
        defaultValue: "false",
        description: "Ulangi video secara terus-menerus.",
      },
    ],
    renderPlayground: (props) => (
      <VideoPlayer
        src={"/sample-video.mp4"}
        controls={Boolean(props.controls)}
        autoPlay={Boolean(props.autoPlay)}
        loop={Boolean(props.loop)}
        maxW={"480px"}
        rounded={"lg"}
      />
    ),
  },

  code_scanner: {
    key: "code_scanner",
    title: "CodeScanner",
    category: "Media",
    description:
      "Scan QR code dari kamera. Mode `single` berhenti setelah berhasil; `continuous` langsung siap scan berikutnya. `validate` menentukan success atau rejected beserta pesannya. Getar dan nada berbeda untuk tiap hasil, cooldown mengabaikan QR yang sama selama jeda `cooldownMs`, dan tersedia fallback ketik manual. Butuh HTTPS dan izin kamera.",
    importPath:
      'import { CodeScanner } from "@/design-system/components/media/code-scanner/code-scanner";',
    component: CodeScanner,
    defaultProps: { mode: "continuous" },
    propsSpec: [
      {
        name: "onScan",
        type: "(r: { value, format, scannedAt }) => void",
        required: true,
        description:
          "Scan yang diterima, dengan timestamp untuk rule scan beruntun.",
      },
      {
        name: "onReject",
        type: "(r, message) => void",
        description: "Scan yang ditolak `validate`.",
      },
      {
        name: "mode",
        type: '"single" | "continuous"',
        defaultValue: "single",
        description: "Berhenti atau lanjut setelah scan berhasil.",
        controlKind: "select",
        options: ["single", "continuous"],
      },
      {
        name: "validate",
        type: "(value) => { ok } | Promise<{ ok }>",
        description: "Tentukan success atau rejected dan pesannya.",
      },
      {
        name: "cooldownMs",
        type: "number",
        defaultValue: 1500,
        description: "Abaikan nilai yang sama selama durasi ini.",
      },
      {
        name: "formats",
        type: "string[]",
        defaultValue: '["qr_code"]',
        description: "Format BarcodeDetector.",
      },
      {
        name: "torch",
        type: "boolean",
        defaultValue: true,
        description: "Tombol senter bila perangkat mendukung.",
      },
      {
        name: "manualEntry",
        type: "{ label, placeholder?, pattern? }",
        description: "Fallback ketik manual.",
      },
      {
        name: "facingMode / paused",
        type: '"environment" | "user" / boolean',
        description: "Kamera dan jeda decoding.",
      },
      {
        name: "haptic / sound",
        type: "boolean",
        defaultValue: true,
        description: "Umpan balik getar dan nada.",
      },
      {
        name: "overlay",
        type: "ReactNode",
        description: "Slot di atas kamera, misalnya penghitung.",
      },
    ],
    a11y: {
      role: "region",
      notes:
        'Hasil dibacakan lewat `role="status"`. Tombol senter memakai `aria-pressed`. Saat izin ditolak, tampil langkah membuka izin dan input manual tetap bisa dipakai.',
    },
    renderPlayground: (props) =>
      (() => {
        const CodeScannerDemo = (props: { mode: "single" | "continuous" }) => {
          // Props
          const { mode } = props;

          // States
          const [scans, setScans] = useState<QrScanResult[]>([]);

          return (
            <VStack w={"full"} maxW={"360px"} gap={3} align={"stretch"}>
              <CodeScanner
                key={mode}
                mode={mode}
                validate={(value) =>
                  value.trim().length >= 3
                    ? { ok: true }
                    : { ok: false, message: "Kode terlalu pendek" }
                }
                onScan={(result) =>
                  setScans((current) => [result, ...current].slice(0, 5))
                }
              />
              {scans.map((scan) => (
                <P
                  key={scan.scannedAt}
                  fontSize={"sm"}
                >{`${scan.value} · ${scan.format}`}</P>
              ))}
            </VStack>
          );
        };
        return (
          <CodeScannerDemo
            mode={(props.mode as "single" | "continuous") || "continuous"}
          />
        );
      })(),
  },

};
