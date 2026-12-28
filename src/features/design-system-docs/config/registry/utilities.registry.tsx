import { Button } from "@/design-system/components/button/button/button";
import { Box } from "@/design-system/components/layout/box/box";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { QrCode } from "@/design-system/components/media/qr-code/qr-code";
import { P } from "@/design-system/components/typography/p/p";
import { DownloadTrigger } from "@/design-system/components/utilities/download-trigger/download-trigger";
import { FormatNumber } from "@/design-system/components/utilities/format-number/format-number";
import {
  PrintLayout,
  usePrint,
} from "@/design-system/components/utilities/print-layout/print-layout";
import type { PrintPageSize } from "@/design-system/components/utilities/print-layout/print-layout.type";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";

export const UTILITIES_DOCS: Record<string, ComponentDocSpec> = {
  print_layout: {
    key: "print_layout",
    title: "PrintLayout",
    category: "Utilities",
    description:
      "Cetak dengan ukuran kertas asli lewat CSS @page: A4, A6, label 50×30 mm, dan struk thermal 58/80 mm. Konten dirender ke root khusus cetak, jadi layar aplikasi tidak ikut tercetak. `columns` membuat grid untuk lembar QR. Pakai bersama `usePrint`.",
    importPath:
      'import { PrintLayout, usePrint } from "@/design-system/components/utilities/print-layout/print-layout";',
    component: PrintLayout,
    defaultProps: { pageSize: "A6", columns: 3 },
    propsSpec: [
      {
        name: "pageSize",
        type: "string",
        defaultValue: "A4",
        description: "Ukuran kertas.",
        controlKind: "select",
        options: ["A4", "A6", "label-50x30", "receipt-58", "receipt-80"],
      },
      {
        name: "orientation",
        type: '"portrait" | "landscape"',
        defaultValue: "portrait",
        description: "Untuk A4 dan A6.",
      },
      {
        name: "columns",
        type: "number",
        defaultValue: 1,
        description: "Kolom grid.",
        controlKind: "number",
      },
      {
        name: "gap / margin",
        type: "string",
        description: "Jarak antar sel dan margin halaman.",
      },
      {
        name: "preview",
        type: "boolean",
        defaultValue: false,
        description: "Tampilkan pratinjau kertas di layar.",
      },
      {
        name: "usePrint({ onBeforePrint, onAfterPrint })",
        type: "{ print, isPrinting }",
        description:
          "`onBeforePrint` boleh async, misalnya menunggu gambar QR.",
      },
    ],
    renderPlayground: (props) =>
      (() => {
        const DEMO_QR_CODES = [
          "ITEM-0001",
          "ITEM-0002",
          "ITEM-0003",
          "ITEM-0004",
          "ITEM-0005",
          "ITEM-0006",
        ];
        const PrintLayoutDemo = (props: {
          pageSize: PrintPageSize;
          columns: number;
        }) => {
          // Props
          const { pageSize, columns } = props;

          // Hooks
          const { print, isPrinting } = usePrint();

          return (
            <VStack w={"full"} gap={3} align={"center"}>
              <Button onClick={() => void print()} loading={isPrinting}>
                {"Cetak"}
              </Button>

              <Box
                w={"full"}
                overflowX={"auto"}
                display={"flex"}
                justifyContent={"center"}
                py={2}
              >
                <PrintLayout
                  pageSize={pageSize}
                  columns={columns}
                  preview={true}
                >
                  {DEMO_QR_CODES.map((code) => (
                    <VStack
                      key={code}
                      gap={1}
                      align={"center"}
                      p={2}
                      border={"1px dashed"}
                      borderColor={"gray.300"}
                    >
                      <QrCode value={code} size={"sm"} />
                      <P fontSize={"xs"} fontWeight={"semibold"}>
                        {code}
                      </P>
                    </VStack>
                  ))}
                </PrintLayout>
              </Box>
            </VStack>
          );
        };
        return (
          <PrintLayoutDemo
            pageSize={(props.pageSize as PrintPageSize) || "A6"}
            columns={Number(props.columns) || 1}
          />
        );
      })(),
  },

  format_number: {
    key: "format_number",
    title: "FormatNumber",
    category: "Utilities",
    description:
      "Format angka, mata uang, dan persen mengikuti locale aktif lewat Intl.NumberFormat.",
    importPath:
      'import { FormatNumber } from "@/design-system/components/utilities/format-number/format-number";',
    component: FormatNumber,
    defaultProps: { value: 1500000, style: "currency" },
    propsSpec: [
      {
        name: "value",
        type: "number",
        defaultValue: 1500000,
        description: "Angka yang diformat.",
        controlKind: "number",
      },
      {
        name: "style",
        type: "string",
        defaultValue: "currency",
        description: "Gaya format Intl.",
        controlKind: "select",
        options: ["decimal", "currency", "percent", "unit"],
      },
    ],
    generateCode: (props) => {
      const style = String(props.style || "currency");
      const currencyProp =
        style === "currency"
          ? '\n  currency={"IDR"}\n  maximumFractionDigits={0}'
          : "";
      return `<FormatNumber
  value={${Number(props.value) || 0}}
  style={"${style}"}${currencyProp}
/>`;
    },
    renderPlayground: (props) => {
      const style = String(props.style || "currency");
      return (
        <FormatNumber
          value={Number(props.value) || 0}
          style={style as "currency"}
          currency={style === "currency" ? "IDR" : undefined}
          maximumFractionDigits={style === "currency" ? 0 : undefined}
          unit={style === "unit" ? "kilogram" : undefined}
        />
      );
    },
  },

  utilities: {
    key: "utilities",
    title: "Utilities & Downloads",
    category: "Utilities",
    description:
      "Utilitas pengunduh berkas otomatis (DownloadTrigger) dan helper ekosistem.",
    importPath:
      'import { DownloadTrigger } from "@/design-system/components/utilities/download-trigger/download-trigger";',
    component: Box,
    defaultProps: {
      fileName: "exium-doc.txt",
      mimeType: "text/plain",
    },
    propsSpec: [
      {
        name: "fileName",
        type: "string",
        defaultValue: "exium-doc.txt",
        description: "Nama file berkas yang akan diunduh (wajib).",
        controlKind: "text",
      },
      {
        name: "mimeType",
        type: "string",
        defaultValue: "text/plain",
        description: "Tipe MIME konten file.",
        controlKind: "select",
        options: [
          "text/plain",
          "application/json",
          "text/csv",
          "application/pdf",
        ],
      },
    ],
    renderPlayground: (props) => (
      <DownloadTrigger
        data={async () =>
          new Blob(["Contoh file download teks Exium DS"], {
            type: String(props.mimeType || "text/plain"),
          })
        }
        fileName={String(props.fileName || "exium-doc.txt")}
        mimeType={String(props.mimeType || "text/plain")}
      >
        <Button variant={"outline"}>
          Download File ({String(props.fileName || "exium-doc.txt")})
        </Button>
      </DownloadTrigger>
    ),
  },
};
