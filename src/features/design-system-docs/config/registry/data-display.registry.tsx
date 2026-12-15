import type {
  FormattedListItem,
  FormattedTableHeader,
} from "@/design-system/components/data-display/data-view/data-view-table.type";
import type {
  DataViewBatchActionsGenerator,
  DataViewItemActionsGenerator,
} from "@/design-system/components/data-display/data-view/data-view.type";
import { DataViewFooter } from "@/design-system/components/data-display/data-view/data-view-footer";
import { DataViewTable } from "@/design-system/components/data-display/data-view/data-view-table";
import { ConfirmationTrigger } from "@/design-system/components/feedback/confirmation-trigger/confirmation-trigger";
import { Box } from "@/design-system/components/layout/box/box";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { toast } from "@/design-system/components/toast";
import { Badge } from "@/design-system/components/typography/badge/badge";
import type { TableDemoItem } from "@/features/design-system-docs/types/ds-docs-spec.type";
import { EyeIcon, NotePencilIcon, TrashIcon } from "@phosphor-icons/react";
import { useMemo } from "react";
import { Countdown } from "@/design-system/components/data-display/countdown/countdown";
import { FileItem } from "@/design-system/components/data-display/file-item/file-item";
import { MaskedText } from "@/design-system/components/data-display/masked-text/masked-text";
import { ScheduleCalendar } from "@/design-system/components/data-display/schedule-calendar/components/schedule-calendar";
import { StatGrid } from "@/design-system/components/data-display/stat-grid/stat-grid";
import { Timeline } from "@/design-system/components/data-display/timeline/timeline";
import { Floorplan } from "@/design-system/components/floorplan/components/floorplan";
import type {
  FloorPlanData,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";
import { Sparkle as PhosphorSparkleIcon } from "@phosphor-icons/react";

export const DATA_DISPLAY_DOCS: Record<string, ComponentDocSpec> = {
  data_table: {
    key: "data_table",
    title: "DataView Table",
    category: "Data Display",
    description:
      "Tabel data virtualized responsif dengan sorting, pagination, checkbox batch, dan menu aksi baris.",
    importPath:
      'import { DataViewTable } from "@/design-system/components/data-display/data-view/data-view-table";\nimport { DataViewFooter } from "@/design-system/components/data-display/data-view/data-view-footer";',
    component: DataViewTable.Root,
    defaultProps: {
      withNumbering: true,
      withStickyMenu: false,
      canBatchSelect: true,
      fixedItemHeight: true,
      virtualized: true,
      page: 1,
      pageSize: 20,
    },
    propsSpec: [
      {
        name: "headers",
        type: "FormattedTableHeader[]",
        defaultValue: "[]",
        description: "Daftar definisi kolom header tabel (wajib).",
      },
      {
        name: "items",
        type: "FormattedListItem[]",
        defaultValue: "[]",
        description: "Daftar data baris tabel (wajib).",
      },
      {
        name: "itemActions",
        type: "DataViewItemActionsGenerator[]",
        defaultValue: undefined,
        description:
          "Definisi menu aksi per baris data (termasuk modal konfirmasi hapus).",
      },
      {
        name: "batchActions",
        type: "DataViewBatchActionsGenerator[]",
        defaultValue: undefined,
        description:
          "Definisi aksi batch ketika satu atau lebih baris dipilih.",
      },
      {
        name: "children",
        type: "ReactNode",
        defaultValue: undefined,
        description: "Sub-komponen Header dan Body tabel (wajib).",
      },
      {
        name: "withNumbering",
        type: "boolean",
        defaultValue: true,
        description: "Tampilkan kolom nomor urut baris data.",
        controlKind: "boolean",
      },
      {
        name: "withStickyMenu",
        type: "boolean",
        defaultValue: false,
        description:
          "Tampilkan tombol menu titik tiga (sticky) di sebelah kanan baris.",
        controlKind: "boolean",
      },
      {
        name: "canBatchSelect",
        type: "boolean",
        defaultValue: true,
        description: "Aktifkan kotak centang pemilihan batch baris.",
        controlKind: "boolean",
      },
      {
        name: "fixedItemHeight",
        type: "boolean",
        defaultValue: true,
        description: "Kunci tinggi baris data secara konsisten.",
        controlKind: "boolean",
      },
      {
        name: "virtualized",
        type: "boolean",
        defaultValue: true,
        description: "Gunakan rendering virtual DOM untuk data jumlah besar.",
        controlKind: "boolean",
      },
      {
        name: "page",
        type: "number",
        defaultValue: 1,
        description: "Nomor halaman aktif saat ini (minimal 1).",
        controlKind: "number",
      },
      {
        name: "pageSize",
        type: "number",
        defaultValue: 20,
        description: "Jumlah data yang ditampilkan per halaman.",
        controlKind: "select",
        options: [10, 20, 50, 100],
      },
    ],
    generateCode: () => `<DataViewTable.Root
  headers={dataList.headers}
  items={dataList.items}
  batchActions={dataList.batchActions}
  itemActions={dataList.itemActions}
>
  <DataViewTable.Header />
  <DataViewTable.Body />
</DataViewTable.Root>`,
    renderPlayground: (props, onPropChange) =>
      (() => {
        const ALL_DEMO_ITEMS: FormattedListItem<TableDemoItem>[] = [
          {
            id: "1",
            data: { name: "Ahmad Dahlan", role: "Surveyor", status: "Aktif" },
            columns: [
              { value: "Ahmad Dahlan", td: "Ahmad Dahlan" },
              { value: "Surveyor", td: "Surveyor" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "2",
            data: {
              name: "Budi Santoso",
              role: "Verifikator",
              status: "Pending",
            },
            columns: [
              { value: "Budi Santoso", td: "Budi Santoso" },
              { value: "Verifikator", td: "Verifikator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "3",
            data: {
              name: "Citra Lestari",
              role: "Administrator",
              status: "Nonaktif",
            },
            columns: [
              { value: "Citra Lestari", td: "Citra Lestari" },
              { value: "Administrator", td: "Administrator" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "4",
            data: {
              name: "Dedi Supriadi",
              role: "Petugas Ukur",
              status: "Aktif",
            },
            columns: [
              { value: "Dedi Supriadi", td: "Dedi Supriadi" },
              { value: "Petugas Ukur", td: "Petugas Ukur" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "5",
            data: {
              name: "Eka Wulandari",
              role: "Validator",
              status: "Pending",
            },
            columns: [
              { value: "Eka Wulandari", td: "Eka Wulandari" },
              { value: "Validator", td: "Validator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "6",
            data: {
              name: "Fajar Pratama",
              role: "Surveyor",
              status: "Nonaktif",
            },
            columns: [
              { value: "Fajar Pratama", td: "Fajar Pratama" },
              { value: "Surveyor", td: "Surveyor" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "7",
            data: {
              name: "Gita Permata",
              role: "Verifikator",
              status: "Aktif",
            },
            columns: [
              { value: "Gita Permata", td: "Gita Permata" },
              { value: "Verifikator", td: "Verifikator" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "8",
            data: {
              name: "Hadi Kusuma",
              role: "Administrator",
              status: "Pending",
            },
            columns: [
              { value: "Hadi Kusuma", td: "Hadi Kusuma" },
              { value: "Administrator", td: "Administrator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "9",
            data: {
              name: "Indra Wijaya",
              role: "Petugas Ukur",
              status: "Nonaktif",
            },
            columns: [
              { value: "Indra Wijaya", td: "Indra Wijaya" },
              { value: "Petugas Ukur", td: "Petugas Ukur" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "10",
            data: { name: "Joko Susilo", role: "Validator", status: "Aktif" },
            columns: [
              { value: "Joko Susilo", td: "Joko Susilo" },
              { value: "Validator", td: "Validator" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "11",
            data: { name: "Kartika Sari", role: "Surveyor", status: "Pending" },
            columns: [
              { value: "Kartika Sari", td: "Kartika Sari" },
              { value: "Surveyor", td: "Surveyor" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "12",
            data: {
              name: "Lukman Hakim",
              role: "Verifikator",
              status: "Nonaktif",
            },
            columns: [
              { value: "Lukman Hakim", td: "Lukman Hakim" },
              { value: "Verifikator", td: "Verifikator" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "13",
            data: {
              name: "Maya Anggraini",
              role: "Administrator",
              status: "Aktif",
            },
            columns: [
              { value: "Maya Anggraini", td: "Maya Anggraini" },
              { value: "Administrator", td: "Administrator" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "14",
            data: {
              name: "Nanda Pratama",
              role: "Petugas Ukur",
              status: "Pending",
            },
            columns: [
              { value: "Nanda Pratama", td: "Nanda Pratama" },
              { value: "Petugas Ukur", td: "Petugas Ukur" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "15",
            data: {
              name: "Oki Setiawan",
              role: "Validator",
              status: "Nonaktif",
            },
            columns: [
              { value: "Oki Setiawan", td: "Oki Setiawan" },
              { value: "Validator", td: "Validator" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "16",
            data: { name: "Putri Rahayu", role: "Surveyor", status: "Aktif" },
            columns: [
              { value: "Putri Rahayu", td: "Putri Rahayu" },
              { value: "Surveyor", td: "Surveyor" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "17",
            data: {
              name: "Qori Fadilah",
              role: "Verifikator",
              status: "Pending",
            },
            columns: [
              { value: "Qori Fadilah", td: "Qori Fadilah" },
              { value: "Verifikator", td: "Verifikator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "18",
            data: {
              name: "Rian Hidayat",
              role: "Administrator",
              status: "Nonaktif",
            },
            columns: [
              { value: "Rian Hidayat", td: "Rian Hidayat" },
              { value: "Administrator", td: "Administrator" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "19",
            data: {
              name: "Siti Nurhaliza",
              role: "Petugas Ukur",
              status: "Aktif",
            },
            columns: [
              { value: "Siti Nurhaliza", td: "Siti Nurhaliza" },
              { value: "Petugas Ukur", td: "Petugas Ukur" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "20",
            data: {
              name: "Teguh Wibowo",
              role: "Validator",
              status: "Pending",
            },
            columns: [
              { value: "Teguh Wibowo", td: "Teguh Wibowo" },
              { value: "Validator", td: "Validator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "21",
            data: { name: "Umar Said", role: "Surveyor", status: "Nonaktif" },
            columns: [
              { value: "Umar Said", td: "Umar Said" },
              { value: "Surveyor", td: "Surveyor" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "22",
            data: {
              name: "Vina Panduwinata",
              role: "Verifikator",
              status: "Aktif",
            },
            columns: [
              { value: "Vina Panduwinata", td: "Vina Panduwinata" },
              { value: "Verifikator", td: "Verifikator" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "23",
            data: {
              name: "Wahyu Nugroho",
              role: "Administrator",
              status: "Pending",
            },
            columns: [
              { value: "Wahyu Nugroho", td: "Wahyu Nugroho" },
              { value: "Administrator", td: "Administrator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "24",
            data: {
              name: "Xavier Pratama",
              role: "Petugas Ukur",
              status: "Nonaktif",
            },
            columns: [
              { value: "Xavier Pratama", td: "Xavier Pratama" },
              { value: "Petugas Ukur", td: "Petugas Ukur" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "25",
            data: { name: "Yusuf Mansur", role: "Validator", status: "Aktif" },
            columns: [
              { value: "Yusuf Mansur", td: "Yusuf Mansur" },
              { value: "Validator", td: "Validator" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "26",
            data: {
              name: "Zainal Arifin",
              role: "Surveyor",
              status: "Pending",
            },
            columns: [
              { value: "Zainal Arifin", td: "Zainal Arifin" },
              { value: "Surveyor", td: "Surveyor" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "27",
            data: {
              name: "Agus Setiawan",
              role: "Verifikator",
              status: "Nonaktif",
            },
            columns: [
              { value: "Agus Setiawan", td: "Agus Setiawan" },
              { value: "Verifikator", td: "Verifikator" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "28",
            data: {
              name: "Bayu Wicaksono",
              role: "Administrator",
              status: "Aktif",
            },
            columns: [
              { value: "Bayu Wicaksono", td: "Bayu Wicaksono" },
              { value: "Administrator", td: "Administrator" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "29",
            data: {
              name: "Cindy Claudia",
              role: "Petugas Ukur",
              status: "Pending",
            },
            columns: [
              { value: "Cindy Claudia", td: "Cindy Claudia" },
              { value: "Petugas Ukur", td: "Petugas Ukur" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "30",
            data: {
              name: "Doni Salmanan",
              role: "Validator",
              status: "Nonaktif",
            },
            columns: [
              { value: "Doni Salmanan", td: "Doni Salmanan" },
              { value: "Validator", td: "Validator" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "31",
            data: {
              name: "Endang Suherman",
              role: "Surveyor",
              status: "Aktif",
            },
            columns: [
              { value: "Endang Suherman", td: "Endang Suherman" },
              { value: "Surveyor", td: "Surveyor" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "32",
            data: {
              name: "Firman Utina",
              role: "Verifikator",
              status: "Pending",
            },
            columns: [
              { value: "Firman Utina", td: "Firman Utina" },
              { value: "Verifikator", td: "Verifikator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "33",
            data: {
              name: "Guntur Triyoga",
              role: "Administrator",
              status: "Nonaktif",
            },
            columns: [
              { value: "Guntur Triyoga", td: "Guntur Triyoga" },
              { value: "Administrator", td: "Administrator" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "34",
            data: {
              name: "Hesti Purwadinata",
              role: "Petugas Ukur",
              status: "Aktif",
            },
            columns: [
              { value: "Hesti Purwadinata", td: "Hesti Purwadinata" },
              { value: "Petugas Ukur", td: "Petugas Ukur" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "35",
            data: {
              name: "Iman Santoso",
              role: "Validator",
              status: "Pending",
            },
            columns: [
              { value: "Iman Santoso", td: "Iman Santoso" },
              { value: "Validator", td: "Validator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "36",
            data: { name: "Julia Perez", role: "Surveyor", status: "Nonaktif" },
            columns: [
              { value: "Julia Perez", td: "Julia Perez" },
              { value: "Surveyor", td: "Surveyor" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "37",
            data: {
              name: "Kevin Sanjaya",
              role: "Verifikator",
              status: "Aktif",
            },
            columns: [
              { value: "Kevin Sanjaya", td: "Kevin Sanjaya" },
              { value: "Verifikator", td: "Verifikator" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "38",
            data: {
              name: "Lilis Karlina",
              role: "Administrator",
              status: "Pending",
            },
            columns: [
              { value: "Lilis Karlina", td: "Lilis Karlina" },
              { value: "Administrator", td: "Administrator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "39",
            data: {
              name: "Mirza Ghulam",
              role: "Petugas Ukur",
              status: "Nonaktif",
            },
            columns: [
              { value: "Mirza Ghulam", td: "Mirza Ghulam" },
              { value: "Petugas Ukur", td: "Petugas Ukur" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "40",
            data: { name: "Nadia Vega", role: "Validator", status: "Aktif" },
            columns: [
              { value: "Nadia Vega", td: "Nadia Vega" },
              { value: "Validator", td: "Validator" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "41",
            data: {
              name: "Onky Alexander",
              role: "Surveyor",
              status: "Pending",
            },
            columns: [
              { value: "Onky Alexander", td: "Onky Alexander" },
              { value: "Surveyor", td: "Surveyor" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "42",
            data: {
              name: "Panji Trihatmodjo",
              role: "Verifikator",
              status: "Nonaktif",
            },
            columns: [
              { value: "Panji Trihatmodjo", td: "Panji Trihatmodjo" },
              { value: "Verifikator", td: "Verifikator" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "43",
            data: {
              name: "Queen Latifah",
              role: "Administrator",
              status: "Aktif",
            },
            columns: [
              { value: "Queen Latifah", td: "Queen Latifah" },
              { value: "Administrator", td: "Administrator" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "44",
            data: {
              name: "Raffi Ahmad",
              role: "Petugas Ukur",
              status: "Pending",
            },
            columns: [
              { value: "Raffi Ahmad", td: "Raffi Ahmad" },
              { value: "Petugas Ukur", td: "Petugas Ukur" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "45",
            data: {
              name: "Sule Prikitiew",
              role: "Validator",
              status: "Nonaktif",
            },
            columns: [
              { value: "Sule Prikitiew", td: "Sule Prikitiew" },
              { value: "Validator", td: "Validator" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "46",
            data: { name: "Taufik Hidayat", role: "Surveyor", status: "Aktif" },
            columns: [
              { value: "Taufik Hidayat", td: "Taufik Hidayat" },
              { value: "Surveyor", td: "Surveyor" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "47",
            data: {
              name: "Uut Permatasari",
              role: "Verifikator",
              status: "Pending",
            },
            columns: [
              { value: "Uut Permatasari", td: "Uut Permatasari" },
              { value: "Verifikator", td: "Verifikator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
          {
            id: "48",
            data: {
              name: "Vicky Prasetyo",
              role: "Administrator",
              status: "Nonaktif",
            },
            columns: [
              { value: "Vicky Prasetyo", td: "Vicky Prasetyo" },
              { value: "Administrator", td: "Administrator" },
              {
                value: "Nonaktif",
                td: <Badge colorPalette={"gray"}>Nonaktif</Badge>,
              },
            ],
          },
          {
            id: "49",
            data: {
              name: "Wulan Guritno",
              role: "Petugas Ukur",
              status: "Aktif",
            },
            columns: [
              { value: "Wulan Guritno", td: "Wulan Guritno" },
              { value: "Petugas Ukur", td: "Petugas Ukur" },
              {
                value: "Aktif",
                td: <Badge colorPalette={"green"}>Aktif</Badge>,
              },
            ],
          },
          {
            id: "50",
            data: {
              name: "Yayan Ruhian",
              role: "Validator",
              status: "Pending",
            },
            columns: [
              { value: "Yayan Ruhian", td: "Yayan Ruhian" },
              { value: "Validator", td: "Validator" },
              {
                value: "Pending",
                td: <Badge colorPalette={"orange"}>Pending</Badge>,
              },
            ],
          },
        ];

        const DataTablePlaygroundDemo = ({
          props,
          onPropChange,
        }: {
          props?: Record<string, unknown>;
          onPropChange?: (name: string, value: unknown) => void;
        }) => {
          // Props
          const withNumbering =
            props?.withNumbering !== undefined
              ? Boolean(props.withNumbering)
              : true;
          const withStickyMenu =
            props?.withStickyMenu !== undefined
              ? Boolean(props.withStickyMenu)
              : false;
          const canBatchSelect =
            props?.canBatchSelect !== undefined
              ? Boolean(props.canBatchSelect)
              : true;
          const fixedItemHeight =
            props?.fixedItemHeight !== undefined
              ? Boolean(props.fixedItemHeight)
              : true;
          const rawPage = Number(props?.page) || 1;
          const page = Math.max(1, rawPage);
          const pageSize = Math.max(1, Number(props?.pageSize) || 20);

          // Handlers (sync page / pageSize back to playground knobs)
          const setPage = (nextPage: number) => {
            const validPage = Math.max(1, nextPage);
            onPropChange?.("page", validPage);
          };

          const setPageSize = (nextSize: number) => {
            onPropChange?.("pageSize", nextSize);
            onPropChange?.("page", 1);
          };

          // Pagination Slice
          const startIndex = (page - 1) * pageSize;
          const paginatedItems = ALL_DEMO_ITEMS.slice(
            startIndex,
            startIndex + pageSize,
          );
          const totalPage = Math.ceil(ALL_DEMO_ITEMS.length / pageSize);

          // Derived Values — Single useMemo for DataList Table Pattern
          const dataList = useMemo(
            () => ({
              headers: [
                { th: "Nama", sortable: true },
                { th: "Peran", sortable: true },
                { th: "Status", sortable: false },
              ] as FormattedTableHeader[],
              items: paginatedItems,
              batchActions:
                [] as DataViewBatchActionsGenerator<TableDemoItem>[],
              itemActions: [
                {
                  key: "view",
                  label: "Lihat Detail",
                  icon: EyeIcon,
                  onClick: (item: TableDemoItem) => {
                    toast.info(`Melihat data ${item.name}`);
                  },
                },
                {
                  key: "edit",
                  label: "Edit Data",
                  icon: NotePencilIcon,
                  onClick: (item: TableDemoItem) => {
                    toast.info(`Mengedit data ${item.name}`);
                  },
                },
                {
                  key: "delete",
                  label: "Hapus",
                  icon: TrashIcon,
                  colorPalette: "red",
                  modal: {
                    triggerComponent: (item: TableDemoItem) => (
                      <ConfirmationTrigger
                        modalKey={`docs-table-delete-${item.name}`}
                        title={"Hapus Data"}
                        description={`Data ${item.name} akan dihapus secara permanen dan tidak dapat dibatalkan.`}
                        confirmLabel={"hapus"}
                        colorPalette={"red"}
                        onConfirm={() => {
                          toast.success(`Data ${item.name} berhasil dihapus.`);
                        }}
                      />
                    ),
                  },
                },
              ] as DataViewItemActionsGenerator<TableDemoItem>[],
            }),
            [paginatedItems],
          );

          return (
            <VStack w={"full"} maxW={"650px"} gap={0} align={"stretch"}>
              <DataViewTable.Root
                headers={dataList.headers}
                items={dataList.items}
                itemActions={dataList.itemActions}
                batchActions={dataList.batchActions}
                withNumbering={withNumbering}
                withStickyMenu={withStickyMenu}
                canBatchSelect={canBatchSelect}
                fixedItemHeight={fixedItemHeight}
                page={page}
                pageSize={pageSize}
              >
                <DataViewTable.Header />
                <DataViewTable.Body />
              </DataViewTable.Root>

              <DataViewFooter
                currentDataLength={dataList.items.length}
                totalData={ALL_DEMO_ITEMS.length}
                totalPage={totalPage}
                page={page}
                setPage={setPage}
                pageSize={pageSize}
                setPageSize={setPageSize}
              />
            </VStack>
          );
        };
        return (
          <DataTablePlaygroundDemo props={props} onPropChange={onPropChange} />
        );
      })(),
  },

  countdown: {
    key: "countdown",
    title: "Countdown",
    category: "Data Display",
    description:
      "Penghitung mundur waktu terformat dengan threshold perubahan warna saat mendekati batas akhir.",
    importPath:
      'import { Countdown } from "@/design-system/components/data-display/countdown/countdown";',
    component: Countdown,
    defaultProps: {
      warningThresholdDays: 3,
      warningThresholdHours: 24,
    },
    propsSpec: [
      {
        name: "finishedAt",
        type: "string | Date",
        defaultValue: undefined,
        description: "Target waktu batas akhir countdown (wajib).",
        controlKind: "text",
      },
      {
        name: "warningThresholdDays",
        type: "number",
        defaultValue: 3,
        description:
          "Batas sisa hari sebelum warna berubah menjadi peringatan.",
        controlKind: "number",
      },
      {
        name: "warningThresholdHours",
        type: "number",
        defaultValue: 24,
        description: "Batas sisa jam sebelum warna berubah menjadi peringatan.",
        controlKind: "number",
      },
      {
        name: "finishColor",
        type: "string",
        defaultValue: "fg.error",
        description: "Token warna teks saat waktu countdown habis.",
        controlKind: "select",
        options: [
          "fg.error",
          "fg.warning",
          "fg.muted",
          "red.fg",
          "orange.fg",
          "blue.fg",
          "fg",
        ],
      },
      {
        name: "clockOffsetMs",
        type: "number",
        defaultValue: 0,
        description:
          "Selisih server time dengan device time (ms) dari sync terakhir. Deadline dari server tetap benar walau jam perangkat diubah.",
        controlKind: "number",
      },
      {
        name: "onFinish",
        type: "() => void",
        description: "Dipanggil sekali saat waktu habis.",
      },
      {
        name: "onThresholdChange",
        type: '(level: "normal" | "warning" | "danger" | "finished") => void',
        description:
          "Dipanggil setiap kali level berubah, misalnya untuk memunculkan reminder.",
      },
    ],
    generateCode: (props) => `<Countdown
  finishedAt={targetIsoDate}
  warningThresholdDays={${Number(props.warningThresholdDays) || 3}}
  warningThresholdHours={${Number(props.warningThresholdHours) || 24}}
/>`,
    renderPlayground: (props) => {
      const tomorrow = new Date(Date.now() + 86400000 * 2).toISOString();
      return (
        <Countdown
          finishedAt={tomorrow}
          warningThresholdDays={Number(props.warningThresholdDays) || 3}
          warningThresholdHours={Number(props.warningThresholdHours) || 24}
          finishColor={String(props.finishColor || "fg.error")}
        />
      );
    },
  },

  stat_grid: {
    key: "stat_grid",
    title: "StatGrid",
    category: "Data Display",
    description:
      "Grid kartu statistik dan KPI metrik ringkas dengan label, nilai numerik terformat, delta badge, dan ikon.",
    importPath:
      'import { StatGrid } from "@/design-system/components/data-display/stat-grid/stat-grid";',
    component: StatGrid.Root,
    defaultProps: {
      columns: 2,
    },
    propsSpec: [
      {
        name: "columns",
        type: "number",
        defaultValue: 2,
        description: "Jumlah kolom kartu statistik dalam grid.",
        controlKind: "select",
        options: [1, 2, 3, 4],
      },
    ],
    generateCode: (
      props,
    ) => `<StatGrid.Root columns={${Number(props.columns) || 2}}>
  <StatGrid.Item index={0} columns={${Number(props.columns) || 2}}>
    <StatGrid.Header>
      <StatGrid.Label>{"Total Pengguna Aktif"}</StatGrid.Label>
    </StatGrid.Header>
    <StatGrid.Value>{"1,248"}</StatGrid.Value>
  </StatGrid.Item>
</StatGrid.Root>`,
    renderPlayground: (props) => (
      <Box w={"full"} maxW={"600px"}>
        <StatGrid.Root columns={Number(props.columns) || 2}>
          <StatGrid.Item index={0} columns={Number(props.columns) || 2}>
            <StatGrid.Header>
              <StatGrid.Label>{"Total Pengguna Aktif"}</StatGrid.Label>
              <StatGrid.Icon icon={PhosphorSparkleIcon} />
            </StatGrid.Header>
            <StatGrid.Value value={14250} suffix={"akun"} />
            <StatGrid.Description>
              {"+12.5% dibanding bulan lalu"}
            </StatGrid.Description>
          </StatGrid.Item>
          <StatGrid.Item index={1} columns={Number(props.columns) || 2}>
            <StatGrid.Header>
              <StatGrid.Label>{"Tingkat Keberhasilan"}</StatGrid.Label>
              <StatGrid.Icon icon={PhosphorSparkleIcon} />
            </StatGrid.Header>
            <StatGrid.Value value={"99.8%"} />
            <StatGrid.Description>
              {"Stabil dalam batas aman"}
            </StatGrid.Description>
          </StatGrid.Item>
        </StatGrid.Root>
      </Box>
    ),
  },

  timeline: {
    key: "timeline",
    title: "Timeline",
    category: "Data Display",
    description:
      "Tampilan alur riwayat waktu dan urutan proses bertahap secara vertikal.",
    importPath:
      'import { Timeline } from "@/design-system/components/data-display/timeline/timeline";',
    component: Timeline.Root,
    defaultProps: {
      size: "md",
    },
    propsSpec: [
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: "md",
        description: "Ukuran indikator dan garis penghubung timeline.",
        controlKind: "select",
        options: ["sm", "md", "lg"],
      },
    ],
    generateCode: (
      props,
    ) => `<Timeline.Root size={"${String(props.size || "md")}"}>
  <Timeline.Item>
    <Timeline.Connector>
      <Timeline.Separator />
      <Timeline.Indicator />
    </Timeline.Connector>
    <Timeline.Content>
      <Timeline.Title>{"Data Dibuat"}</Timeline.Title>
      <Timeline.Description>{"10 menit lalu"}</Timeline.Description>
    </Timeline.Content>
  </Timeline.Item>
</Timeline.Root>`,
    renderPlayground: (props) => (
      <Box w={"full"} maxW={"400px"}>
        <Timeline.Root size={(props.size as "sm" | "md" | "lg") || "md"}>
          <Timeline.Item>
            <Timeline.Connector>
              <Timeline.Separator />
              <Timeline.Indicator />
            </Timeline.Connector>
            <Timeline.Content>
              <Timeline.Title>{"Berkas Diterima"}</Timeline.Title>
              <Timeline.Description>
                {"Dokumen permohonan berhasil diunggah"}
              </Timeline.Description>
            </Timeline.Content>
          </Timeline.Item>
          <Timeline.Item>
            <Timeline.Connector>
              <Timeline.Separator />
              <Timeline.Indicator />
            </Timeline.Connector>
            <Timeline.Content>
              <Timeline.Title>{"Verifikasi Lapangan"}</Timeline.Title>
              <Timeline.Description>
                {"Petugas melakukan pengukuran spasial"}
              </Timeline.Description>
            </Timeline.Content>
          </Timeline.Item>
        </Timeline.Root>
      </Box>
    ),
  },

  file_item: {
    key: "file_item",
    title: "FileItem",
    category: "Data Display",
    description:
      "Komponen kartu representasi berkas lampiran dengan ikon jenis berkas, label ukuran, dan aksi.",
    importPath:
      'import { FileItem } from "@/design-system/components/data-display/file-item/file-item";',
    component: FileItem,
    defaultProps: {
      name: "laporan-survei-2026.pdf",
      sizeLabel: "2.4 MB",
      mimeType: "application/pdf",
      disabled: false,
    },
    propsSpec: [
      {
        name: "name",
        type: "string",
        defaultValue: "laporan-survei-2026.pdf",
        description: "Nama berkas yang ditampilkan.",
        controlKind: "text",
      },
      {
        name: "sizeLabel",
        type: "string",
        defaultValue: "2.4 MB",
        description: "Label ukuran berkas (misal: 2.4 MB).",
        controlKind: "text",
      },
      {
        name: "mimeType",
        type: "string",
        defaultValue: "application/pdf",
        description: "Tipe MIME berkas untuk menentukan ikon visual.",
        controlKind: "select",
        options: [
          "application/pdf",
          "image/jpeg",
          "image/png",
          "application/zip",
          "text/csv",
          "text/plain",
        ],
      },
      {
        name: "disabled",
        type: "boolean",
        defaultValue: false,
        description: "Menonaktifkan interaksi kartu berkas.",
        controlKind: "boolean",
      },
    ],
    generateCode: (props) => {
      const disProp = props.disabled ? "\n  disabled={true}" : "";
      return `<FileItem
  name={"${String(props.name || "dokumen.pdf")}"}
  sizeLabel={"${String(props.sizeLabel || "1.2 MB")}"}
  mimeType={"${String(props.mimeType || "application/pdf")}"}${disProp}
  onDelete={() => {}}
/>`;
    },
    renderPlayground: (props) => (
      <Box w={"full"} maxW={"380px"}>
        <FileItem
          name={String(props.name || "dokumen.pdf")}
          sizeLabel={String(props.sizeLabel || "1.2 MB")}
          mimeType={String(props.mimeType || "application/pdf")}
          disabled={Boolean(props.disabled)}
          onDelete={() => {}}
        />
      </Box>
    ),
  },

  masked_text: {
    key: "masked_text",
    title: "MaskedText",
    category: "Data Display",
    description:
      "Tampilan teks data sensitif tersamarkan (masking sensor) dengan tombol toggle intip dan salin teks.",
    importPath:
      'import { MaskedText } from "@/design-system/components/data-display/masked-text/masked-text";',
    component: MaskedText,
    defaultProps: {
      value: "3271041908990001",
      maskLength: 16,
      defaultVisible: false,
      withCopy: true,
      withToggle: true,
    },
    propsSpec: [
      {
        name: "value",
        type: "string",
        defaultValue: "3271041908990001",
        description: "Nilai data sensitif asli yang dimasking.",
        controlKind: "text",
      },
      {
        name: "maskLength",
        type: "number",
        defaultValue: 16,
        description: "Jumlah karakter simbol masker saat tersembunyi.",
        controlKind: "number",
      },
      {
        name: "defaultVisible",
        type: "boolean",
        defaultValue: false,
        description: "Status awal visibilitas teks.",
        controlKind: "boolean",
      },
      {
        name: "withCopy",
        type: "boolean",
        defaultValue: true,
        description: "Tampilkan tombol salin teks ke clipboard.",
        controlKind: "boolean",
      },
      {
        name: "withToggle",
        type: "boolean",
        defaultValue: true,
        description: "Tampilkan tombol intip (eye toggle).",
        controlKind: "boolean",
      },
    ],
    generateCode: (props) => `<MaskedText
  value={"${String(props.value || "3271041908990001")}"}
  maskLength={${Number(props.maskLength) || 16}}
  defaultVisible={${Boolean(props.defaultVisible)}}
  withCopy={${Boolean(props.withCopy)}}
  withToggle={${Boolean(props.withToggle)}}
/>`,
    renderPlayground: (props) => (
      <Box w={"full"} maxW={"320px"}>
        <MaskedText
          value={String(props.value || "3271041908990001")}
          maskLength={Number(props.maskLength) || 16}
          defaultVisible={Boolean(props.defaultVisible)}
          withCopy={Boolean(props.withCopy)}
          withToggle={Boolean(props.withToggle)}
        />
      </Box>
    ),
  },

  schedule_calendar: {
    key: "schedule_calendar",
    title: "ScheduleCalendar",
    category: "Data Display",
    description:
      "Kalender jadwal bulanan dengan event badge per tanggal untuk shift, kampanye, atau jadwal operasional.",
    importPath:
      'import { ScheduleCalendar } from "@/design-system/components/data-display/schedule-calendar/schedule-calendar";',
    component: ScheduleCalendar,
    defaultProps: { maxEventsPerCell: 3 },
    propsSpec: [
      {
        name: "events",
        type: "ScheduleCalendarEvent[]",
        description: "Daftar event dengan id, title, date, dan colorPalette.",
      },
      {
        name: "maxEventsPerCell",
        type: "number",
        defaultValue: "3",
        description: "Maksimal badge event per sel tanggal sebelum overflow.",
      },
      {
        name: "onEventClick",
        type: "(event: ScheduleCalendarEvent) => void",
        description: "Callback saat event badge diklik.",
      },
      {
        name: "onSlotClick",
        type: "(date: Date) => void",
        description: "Callback saat sel tanggal diklik.",
      },
    ],
    renderPlayground: (props) => {
      const today = new Date();
      const addDays = (d: number) =>
        new Date(today.getFullYear(), today.getMonth(), today.getDate() + d);

      return (
        <ScheduleCalendar
          maxEventsPerCell={Number(props.maxEventsPerCell) || 3}
          events={[
            {
              id: "1",
              title: "Shift Pagi",
              date: today,
              colorPalette: "blue",
            },
            {
              id: "2",
              title: "Briefing Tim",
              date: today,
              colorPalette: "green",
            },
            {
              id: "4",
              title: "Meditasi",
              date: today,
              colorPalette: "green",
            },
            {
              id: "5",
              title: "Beli pakan",
              date: today,
              colorPalette: "green",
            },
            {
              id: "3",
              title: "Vaksinasi Ternak",
              date: addDays(2),
              colorPalette: "orange",
            },
          ]}
        />
      );
    },
  },

  floorplan_builder: {
    key: "floorplan_builder",
    title: "Floorplan",
    category: "Data Display",
    description:
      "Builder denah 2D (tembok, pintu, jendela, fence, tangga) dan penataan object 3D bergaya Sims-lite dengan wall cutaway, auto-face, cluster stack 2D, legenda, toggle View Only, dan cetak A4 per lantai.",
    importPath:
      'import { Floorplan } from "@/design-system/components/floorplan/components/floorplan-builder";',
    component: Floorplan,
    defaultProps: {
      readOnly: false,
      canEditStructure: true,
      canEditObjects: true,
      gridSnapStep: 0.25,
    },
    propsSpec: [
      {
        name: "readOnly",
        type: "boolean",
        defaultValue: false,
        description: "Kunci seluruh builder ke mode View Only.",
        controlKind: "boolean",
      },
      {
        name: "canEditStructure",
        type: "boolean",
        defaultValue: true,
        description: "Izinkan edit struktur ruang di mode 2D.",
        controlKind: "boolean",
      },
      {
        name: "canEditObjects",
        type: "boolean",
        defaultValue: true,
        description: "Izinkan taruh, geser, dan hapus object.",
        controlKind: "boolean",
      },
    ],
    generateCode: (props) => `<Floorplan
  defaultFloors={SAMPLE_FLOORS}
  defaultObjects={SAMPLE_OBJECTS}
  readOnly={${Boolean(props.readOnly)}}
  canEditStructure={${props.canEditStructure !== false}}
  canEditObjects={${props.canEditObjects !== false}}
/>`,
    renderPlayground: (props) => {
      const sampleFloors: FloorPlanData[] = [
        {
          id: "fl-1",
          name: "Bar & Alva Sales Station",
          level: 1,
          elevationY: 0,
          width: 23,
          depth: 25,
          floorPolygons: [
            {
              id: "floor-ada9c613",
              points: [
                {
                  x: -7,
                  z: -9,
                },
                {
                  x: 7,
                  z: -9,
                },
                {
                  x: 7,
                  z: 8,
                },
                {
                  x: -7,
                  z: 8,
                },
              ],
            },
          ],
          segments: [
            {
              id: "wall-047f4c71",
              kind: "wall",
              x1: 3,
              z1: -7,
              x2: 7,
              z2: -7,
            },
            {
              id: "wall-ba0b56b8",
              kind: "wall",
              x1: 7,
              z1: 1,
              x2: 6,
              z2: 1,
            },
            {
              id: "wall-1d7c26ef",
              kind: "wall",
              x1: 6,
              z1: 1,
              x2: 6,
              z2: -6,
              openings: [
                {
                  id: "door-5432fe7f",
                  kind: "door",
                  offsetRatio: 0.1,
                  width: 1,
                },
              ],
            },
            {
              id: "wall-afd7fa27",
              kind: "wall",
              x1: 6,
              z1: -6,
              x2: 3,
              z2: -6,
            },
            {
              id: "wall-2c902238",
              kind: "wall",
              x1: 4,
              z1: -7,
              x2: 4,
              z2: -9,
              openings: [
                {
                  id: "door-2294b2e7",
                  kind: "door",
                  offsetRatio: 0.5,
                  width: 1,
                },
              ],
            },
            {
              id: "wall-56e931c9",
              kind: "wall",
              x1: 7,
              z1: -9,
              x2: 7,
              z2: 8,
            },
            {
              id: "wall-95131ed1",
              kind: "wall",
              x1: 7,
              z1: -9,
              x2: 4,
              z2: -9,
            },
            {
              id: "wall-43ed0847",
              kind: "wall",
              x1: -2,
              z1: 8,
              x2: 7,
              z2: 8,
              openings: [
                {
                  id: "door-dbb8af6f",
                  kind: "door",
                  offsetRatio: 0.611,
                  width: 1,
                },
                {
                  id: "door-34a01336",
                  kind: "door",
                  offsetRatio: 0.5,
                  width: 1,
                },
              ],
            },
            {
              id: "wall-4e1ec921",
              kind: "wall",
              x1: 0,
              z1: -9,
              x2: 4,
              z2: -9,
            },
            {
              id: "wall-fd064452",
              kind: "wall",
              x1: 0,
              z1: -9,
              x2: -7,
              z2: -9,
            },
            {
              id: "wall-2a2eab4f",
              kind: "wall",
              x1: -7,
              z1: -9,
              x2: -7,
              z2: 8,
            },
            {
              id: "wall-c07c8a3b",
              kind: "wall",
              x1: -7,
              z1: -1,
              x2: 0,
              z2: -1,
              openings: [
                {
                  id: "door-480f00a2",
                  kind: "door",
                  offsetRatio: 0.143,
                  width: 1,
                },
              ],
            },
            {
              id: "wall-06c85396",
              kind: "wall",
              x1: -7,
              z1: 8,
              x2: -2,
              z2: 8,
              openings: [
                {
                  id: "door-d8163ca6",
                  kind: "door",
                  offsetRatio: 0.3,
                  width: 1,
                },
                {
                  id: "door-b756f334",
                  kind: "door",
                  offsetRatio: 0.5,
                  width: 1,
                },
              ],
            },
            {
              id: "wall-1598c493",
              kind: "wall",
              x1: 0,
              z1: -2,
              x2: 0,
              z2: 0,
            },
            {
              id: "wall-1ce1b5d2",
              kind: "wall",
              x1: 0,
              z1: -7,
              x2: -5,
              z2: -7,
            },
            {
              id: "wall-5e586b37",
              kind: "wall",
              x1: 0,
              z1: -9,
              x2: 0,
              z2: -7,
            },
            {
              id: "glass-wall-63b5d41c",
              kind: "glass-wall",
              x1: 0,
              z1: -7,
              x2: 0,
              z2: -2,
            },
          ],
          stairs: [
            {
              id: "stair-6bae8b47",
              shape: "stair-l",
              x1: 3,
              z1: -6.5,
              x2: 6.5,
              z2: -2.5,
              points: [
                {
                  x: 3,
                  z: -6.5,
                },
                {
                  x: 6.5,
                  z: -6.5,
                },
                {
                  x: 6.5,
                  z: -2.5,
                },
              ],
              width: 1,
              elevationStart: 0,
              elevationEnd: 3,
            },
            {
              id: "stair-47135166",
              shape: "stair-u",
              x1: -4,
              z1: -8.5,
              x2: -4,
              z2: -7.5,
              points: [
                {
                  x: -4,
                  z: -8.5,
                },
                {
                  x: -0.5,
                  z: -8.5,
                },
                {
                  x: -0.5,
                  z: -7.5,
                },
                {
                  x: -4,
                  z: -7.5,
                },
              ],
              width: 1,
              elevationStart: 0,
              elevationEnd: 3,
            },
          ],
          blocks: [
            {
              id: "blk-e041b1fe",
              kind: "block-cube",
              x: 6.5,
              z: 6,
              width: 1,
              depth: 4,
              height: 1,
              rotationY: 0,
              elevation: 0,
            },
            {
              id: "blk-ca649395",
              kind: "block-cube",
              x: 4.5,
              z: 6.5,
              width: 1,
              depth: 3,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-ce3e766f",
              kind: "block-cube",
              x: 4.5,
              z: 4,
              width: 1,
              depth: 2,
              height: 1.3,
              rotationY: 0,
            },
            {
              id: "blk-80f852f9",
              kind: "block-cube",
              x: 6.5,
              z: 3.5,
              width: 1,
              depth: 1,
              height: 2.1,
              rotationY: 0,
            },
            {
              id: "blk-afe05de3",
              kind: "block-cube",
              x: 6.75,
              z: 2,
              width: 0.5,
              depth: 2,
              height: 3,
              rotationY: 0,
            },
            {
              id: "blk-39224a96",
              kind: "block-cylinder",
              x: 4,
              z: -2,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-6aaf66f5",
              kind: "block-cylinder",
              x: 4,
              z: -4,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-7c4f4a67",
              kind: "block-cylinder",
              x: 3,
              z: 1.25,
              width: 3,
              depth: 1.5,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-234c849a",
              kind: "block-cube",
              x: 0,
              z: 3,
              width: 1,
              depth: 3,
              height: 0.5,
              rotationY: 0,
            },
            {
              id: "blk-780bb4dc",
              kind: "block-cube",
              x: 5.75,
              z: -3.25,
              width: 0.5,
              depth: 5.5,
              height: 3,
              rotationY: 0,
            },
            {
              id: "blk-b048f6b3",
              kind: "block-cube",
              x: -0.5,
              z: -0.25,
              width: 1,
              depth: 0.5,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-6cbb86d5",
              kind: "block-cylinder",
              x: -2.5,
              z: 5.5,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-58d48b0c",
              kind: "block-cylinder",
              x: -4.5,
              z: 3,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-a38c78fe",
              kind: "block-cylinder",
              x: -2.5,
              z: 3,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-2215a632",
              kind: "block-ramp",
              x: -4.75,
              z: -3.25,
              width: 1.5,
              depth: 1,
              height: 1,
              rotationY: 1.5707963267948966,
            },
            {
              id: "blk-8020f833",
              kind: "block-cube",
              x: -4.75,
              z: -5,
              width: 1,
              depth: 2,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-987b671d",
              kind: "block-cube",
              x: -2.25,
              z: -5,
              width: 1,
              depth: 2,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-fcc63e42",
              kind: "block-ramp",
              x: -2.25,
              z: -3.25,
              width: 1.5,
              depth: 1,
              height: 1,
              rotationY: 1.5707963267948966,
            },
            {
              id: "blk-ad8e030a",
              kind: "block-cylinder",
              x: 6.5,
              z: -8.65,
              width: 1,
              depth: 0.7,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-567a4a93",
              kind: "block-cube",
              x: 6.5,
              z: -7.5,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-afe19a3b",
              kind: "block-cube",
              x: 6.5,
              z: 5.5,
              width: 1,
              depth: 5,
              height: 1,
              rotationY: 0,
              elevation: 2,
            },
          ],
          labels: [
            {
              id: "lbl-c02a81c1",
              text: "Folkafe Bar",
              x: 5.5,
              z: 3.5,
            },
            {
              id: "lbl-0cee7ffc",
              text: "Alva  Sales Booth",
              x: -0.5,
              z: -0.5,
            },
            {
              id: "lbl-e97f08d2",
              text: "Alva Workshop",
              x: -3.5,
              z: -4,
            },
            {
              id: "lbl-b820de9c",
              text: "Alva Customer Area",
              x: 3,
              z: -3,
            },
            {
              id: "lbl-c4b2d112",
              text: "Alva Customer Area",
              x: -4,
              z: 4,
            },
            {
              id: "lbl-c76ef050",
              text: "Toilet",
              x: 5.75,
              z: -8,
            },
          ],
        },
        {
          id: "fl-79f4f485",
          level: 2,
          name: "Folkafe",
          elevationY: 3,
          width: 23,
          depth: 25,
          segments: [
            {
              id: "wall-6e0ad2f1",
              kind: "wall",
              x1: 7,
              z1: -6.5,
              x2: 7,
              z2: 8,
              openings: [],
            },
            {
              id: "wall-4aece679",
              kind: "wall",
              x1: -1,
              z1: 3.5,
              x2: -1,
              z2: 8,
            },
            {
              id: "wall-7fad464b",
              kind: "wall",
              x1: -7,
              z1: 8,
              x2: -7,
              z2: -9,
            },
            {
              id: "wall-a6c8388f",
              kind: "wall",
              x1: 7,
              z1: -6.5,
              x2: 7,
              z2: -9,
            },
            {
              id: "fence-9e27284d",
              kind: "fence",
              x1: -1,
              z1: 8,
              x2: 7,
              z2: 8,
            },
            {
              id: "wall-c801316e",
              kind: "wall",
              x1: -1,
              z1: 3.5,
              x2: -1,
              z2: 1.5,
            },
            {
              id: "wall-70a7802e",
              kind: "wall",
              x1: -5,
              z1: -9,
              x2: -7,
              z2: -9,
            },
            {
              id: "wall-d1aac66d",
              kind: "wall",
              x1: 6,
              z1: -6,
              x2: 6,
              z2: -2.5,
            },
            {
              id: "wall-1c4cf4dc",
              kind: "wall",
              x1: 6,
              z1: -6,
              x2: 3,
              z2: -6,
            },
            {
              id: "wall-b8800384",
              kind: "wall",
              x1: 3,
              z1: -7,
              x2: 3,
              z2: -6,
              openings: [
                {
                  id: "door-940d6fc0",
                  kind: "door",
                  offsetRatio: 0.5,
                  width: 1,
                },
              ],
            },
            {
              id: "wall-d3c444c1",
              kind: "wall",
              x1: 3,
              z1: -7,
              x2: 7,
              z2: -7,
            },
            {
              id: "wall-8fdca2ea",
              kind: "wall",
              x1: 4,
              z1: -7,
              x2: 4,
              z2: -9,
              openings: [
                {
                  id: "door-d6a800dd",
                  kind: "door",
                  offsetRatio: 0.5,
                  width: 1,
                },
              ],
            },
            {
              id: "wall-d6c19e79",
              kind: "wall",
              x1: 4,
              z1: -9,
              x2: 7,
              z2: -9,
            },
            {
              id: "glass-wall-107ea1b7",
              kind: "glass-wall",
              x1: -7,
              z1: 8,
              x2: -2.5,
              z2: 10,
            },
            {
              id: "glass-wall-e7ff1022",
              kind: "glass-wall",
              x1: -2.5,
              z1: 10,
              x2: -1,
              z2: 8,
            },
            {
              id: "wall-289c1c7e",
              kind: "wall",
              x1: 4,
              z1: -9,
              x2: -5.25,
              z2: -9,
            },
            {
              id: "wall-9161150b",
              kind: "wall",
              x1: 0,
              z1: -9,
              x2: 0,
              z2: -7,
            },
            {
              id: "wall-59ac3908",
              kind: "wall",
              x1: -7,
              z1: -0.5,
              x2: -6,
              z2: -0.5,
            },
            {
              id: "wall-3d8ce8ec",
              kind: "wall",
              x1: -6,
              z1: -0.5,
              x2: -6,
              z2: -7,
            },
            {
              id: "wall-8f67f296",
              kind: "wall",
              x1: -6,
              z1: -7,
              x2: 0,
              z2: -7,
            },
            {
              id: "glass-wall-966b2e6d",
              kind: "glass-wall",
              x1: -1,
              z1: 4,
              x2: 7,
              z2: 4,
              openings: [
                {
                  id: "door-62e0c54d",
                  kind: "door",
                  offsetRatio: 0.875,
                  width: 1,
                },
              ],
            },
          ],
          stairs: [
            {
              id: "stair-9c2ed335",
              shape: "stair-l",
              x1: 3.5,
              z1: -6.5,
              x2: 6.5,
              z2: -2.5,
              points: [
                {
                  x: 3.5,
                  z: -6.5,
                },
                {
                  x: 6.5,
                  z: -6.5,
                },
                {
                  x: 6.5,
                  z: -2.5,
                },
              ],
              width: 1,
              elevationStart: 3,
              elevationEnd: 6,
            },
            {
              id: "stair-a916de08",
              shape: "stair",
              x1: -6.5,
              z1: -6,
              x2: -6.5,
              z2: -0.5,
              width: 1,
              elevationStart: 3,
              elevationEnd: 6,
            },
          ],
          zones: [],
          floorPolygons: [
            {
              id: "floor-177a30c4",
              points: [
                {
                  x: -7,
                  z: -9,
                },
                {
                  x: 7,
                  z: -9,
                },
                {
                  x: 7,
                  z: 8,
                },
                {
                  x: -1,
                  z: 8,
                },
                {
                  x: -2.5,
                  z: 10,
                },
                {
                  x: -7,
                  z: 8,
                },
              ],
            },
          ],
          blocks: [
            {
              id: "blk-b8bace33",
              kind: "block-cube",
              x: 3,
              z: 7.75,
              width: 8,
              depth: 0.5,
              height: 0.2,
              rotationY: 0,
              elevation: 0.7,
            },
            {
              id: "blk-53a37e05",
              kind: "block-cube",
              x: 0.5,
              z: 4.75,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-2e4bbfa8",
              kind: "block-cube",
              x: 2,
              z: 4.75,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-9f84e838",
              kind: "block-cube",
              x: 3.5,
              z: 4.75,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-d83da99d",
              kind: "block-cylinder",
              x: 2.5,
              z: -0.25,
              width: 3,
              depth: 1.5,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-fae1f7b2",
              kind: "block-cylinder",
              x: 4.25,
              z: 2.5,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-00a7727e",
              kind: "block-cylinder",
              x: 2,
              z: 2.5,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-1a0a0ac5",
              kind: "block-cylinder",
              x: -0.25,
              z: 2.5,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-4b78ccc7",
              kind: "block-cylinder",
              x: 5,
              z: -3,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-7501e7dc",
              kind: "block-cylinder",
              x: 5,
              z: -4.5,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-027c0bcb",
              kind: "block-cube",
              x: -1.75,
              z: -3,
              width: 3.5,
              depth: 2,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-f5a508cd",
              kind: "block-cylinder",
              x: -6,
              z: 7,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-1b95f485",
              kind: "block-cylinder",
              x: -6,
              z: 5,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-6b734e6f",
              kind: "block-cylinder",
              x: -6,
              z: 3,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-b9642b3e",
              kind: "block-cylinder",
              x: -6,
              z: 1,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-ecfdfd3f",
              kind: "block-cylinder",
              x: 6.5,
              z: -8.65,
              width: 1,
              depth: 0.7,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-289f26c4",
              kind: "block-cube",
              x: 6.5,
              z: -7.5,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-93e59646",
              kind: "block-cube",
              x: 2,
              z: 3.75,
              width: 6,
              depth: 0.5,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-84169786",
              kind: "block-cylinder",
              x: 6,
              z: 6.75,
              width: 0.8,
              depth: 0.8,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-ea27b373",
              kind: "block-cylinder",
              x: 4,
              z: 6.75,
              width: 0.8,
              depth: 0.8,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-29be0f6e",
              kind: "block-cylinder",
              x: 2,
              z: 6.75,
              width: 0.8,
              depth: 0.8,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-b03d132c",
              kind: "block-cylinder",
              x: 0,
              z: 6.75,
              width: 0.8,
              depth: 0.8,
              height: 1,
              rotationY: 0,
            },
          ],
          labels: [
            {
              id: "lbl-0eb02f50",
              text: "Folkafe Customer Area",
              x: 0,
              z: -0.5,
            },
            {
              id: "lbl-22dbd3e4",
              text: "Toilet",
              x: 5.5,
              z: -8,
            },
          ],
        },
        {
          id: "fl-437ade79",
          level: 3,
          name: "Alva Office",
          elevationY: 6,
          width: 23,
          depth: 25,
          segments: [
            {
              id: "wall-2205ed69",
              kind: "wall",
              x1: -7,
              z1: -9,
              x2: 7,
              z2: -9,
            },
            {
              id: "wall-2723e38f",
              kind: "wall",
              x1: 7,
              z1: -9,
              x2: 7,
              z2: 8.25,
            },
            {
              id: "wall-015f8ccd",
              kind: "wall",
              x1: -7,
              z1: 8,
              x2: -7,
              z2: -9,
            },
            {
              id: "wall-7c70c94f",
              kind: "wall",
              x1: 7,
              z1: -7,
              x2: 6,
              z2: -7,
            },
            {
              id: "wall-a200e0ab",
              kind: "wall",
              x1: 6,
              z1: -7,
              x2: 6,
              z2: -2.5,
            },
            {
              id: "wall-83b0e451",
              kind: "wall",
              x1: 6,
              z1: -7,
              x2: 4.5,
              z2: -7,
            },
            {
              id: "wall-07517efb",
              kind: "wall",
              x1: -7,
              z1: 0.5,
              x2: 7,
              z2: 0.5,
              openings: [
                {
                  id: "door-b9578646",
                  kind: "door",
                  offsetRatio: 0.5,
                  width: 2,
                },
              ],
            },
            {
              id: "glass-wall-10c6c05d",
              kind: "glass-wall",
              x1: -7,
              z1: 4.5,
              x2: 7,
              z2: 4.5,
              openings: [
                {
                  id: "door-bf3cc58c",
                  kind: "door",
                  offsetRatio: 0.571,
                  width: 1,
                },
                {
                  id: "door-45f85a3d",
                  kind: "door",
                  offsetRatio: 0.429,
                  width: 1,
                },
              ],
            },
            {
              id: "glass-wall-91c244ee",
              kind: "glass-wall",
              x1: 0,
              z1: 4.5,
              x2: 0,
              z2: 8,
            },
            {
              id: "glass-wall-cfc1bfb2",
              kind: "glass-wall",
              x1: -7,
              z1: 8,
              x2: 7,
              z2: 8.25,
            },
            {
              id: "wall-ae6b9e7a",
              kind: "wall",
              x1: -1,
              z1: -9,
              x2: -1,
              z2: -6.5,
              openings: [
                {
                  id: "door-34057897",
                  kind: "door",
                  offsetRatio: 0.74,
                  width: 1,
                },
              ],
            },
            {
              id: "wall-1051f86f",
              kind: "wall",
              x1: -5.5,
              z1: -6.5,
              x2: -7,
              z2: -6.5,
            },
            {
              id: "wall-7786ba54",
              kind: "wall",
              x1: 4.5,
              z1: -7,
              x2: 3,
              z2: -7,
            },
            {
              id: "wall-cd309f58",
              kind: "wall",
              x1: 4,
              z1: -7,
              x2: 4,
              z2: -9,
              openings: [
                {
                  id: "door-6082c3ff",
                  kind: "door",
                  offsetRatio: 0.5,
                  width: 1,
                },
              ],
            },
            {
              id: "wall-817ea242",
              kind: "wall",
              x1: -6,
              z1: -0.5,
              x2: -6,
              z2: -6.5,
            },
            {
              id: "wall-6d56a5d1",
              kind: "wall",
              x1: 3,
              z1: 0.5,
              x2: 3,
              z2: -1.5,
            },
            {
              id: "wall-b67fe245",
              kind: "wall",
              x1: -5.5,
              z1: -6.5,
              x2: -1,
              z2: -6.5,
              openings: [
                {
                  id: "door-aa6931e1",
                  kind: "door",
                  offsetRatio: 0.778,
                  width: 1,
                },
              ],
            },
            {
              id: "wall-46624a78",
              kind: "wall",
              x1: -1,
              z1: -6.5,
              x2: -1,
              z2: -5.5,
            },
            {
              id: "wall-cab79ff7",
              kind: "wall",
              x1: -1,
              z1: -5.5,
              x2: 1.5,
              z2: -5.5,
            },
            {
              id: "wall-d431c850",
              kind: "wall",
              x1: 1.5,
              z1: -5.5,
              x2: 1.5,
              z2: -8.75,
            },
            {
              id: "wall-d795507b",
              kind: "wall",
              x1: -5,
              z1: -9,
              x2: -5,
              z2: -6.5,
              openings: [
                {
                  id: "door-c6e6ec9b",
                  kind: "door",
                  offsetRatio: 0.6,
                  width: 1,
                },
              ],
            },
          ],
          stairs: [],
          zones: [],
          floorPolygons: [
            {
              id: "floor-fe59619b",
              points: [
                {
                  x: -7,
                  z: -9,
                },
                {
                  x: 7,
                  z: -9,
                },
                {
                  x: 7,
                  z: 8.25,
                },
                {
                  x: -1,
                  z: 8.25,
                },
                {
                  x: -2.5,
                  z: 10,
                },
                {
                  x: -7,
                  z: 8,
                },
              ],
            },
          ],
          blocks: [
            {
              id: "blk-4e901568",
              kind: "block-cube",
              x: -2.25,
              z: -8.5,
              width: 2.5,
              depth: 1,
              height: 0.5,
              rotationY: 0,
            },
            {
              id: "blk-a65d410f",
              kind: "block-cube",
              x: -2,
              z: -8.75,
              width: 2,
              depth: 0.5,
              height: 1.5,
              rotationY: 0,
            },
            {
              id: "blk-d51d1639",
              kind: "block-cube",
              x: -4.25,
              z: -8.5,
              width: 1.5,
              depth: 1,
              height: 3,
              rotationY: 0,
            },
            {
              id: "blk-ad25585d",
              kind: "block-cube",
              x: 5.5,
              z: -6.5,
              width: 1,
              depth: 1,
              height: 3,
              rotationY: 0,
            },
            {
              id: "blk-87763f4f",
              kind: "block-cube",
              x: 5.5,
              z: -3,
              width: 1,
              depth: 1,
              height: 3,
              rotationY: 0,
            },
            {
              id: "blk-753cdf64",
              kind: "block-cube",
              x: 5.75,
              z: -4.75,
              width: 0.5,
              depth: 2.5,
              height: 0.5,
              rotationY: 0,
              elevation: 1.5,
            },
            {
              id: "blk-4db2ad0c",
              kind: "block-cube",
              x: 5.5,
              z: -4.75,
              width: 1,
              depth: 2.5,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-45cc19ab",
              kind: "block-cube",
              x: 5.5,
              z: -4.75,
              width: 1,
              depth: 2.5,
              height: 1,
              rotationY: 0,
              elevation: 2,
            },
            {
              id: "blk-4d119959",
              kind: "block-cube",
              x: -4.55,
              z: -6.1,
              width: 2.9,
              depth: 0.8,
              height: 0.8,
              rotationY: 0,
            },
            {
              id: "blk-ab1136a4",
              kind: "block-cylinder",
              x: -4.5,
              z: -4.5,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-f1340b8b",
              kind: "block-cylinder",
              x: -6.5,
              z: -8.15,
              width: 1,
              depth: 0.7,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-b6acfe63",
              kind: "block-cube",
              x: -6.5,
              z: -7,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-aa362b0c",
              kind: "block-cylinder",
              x: 6.5,
              z: -8.65,
              width: 1,
              depth: 0.7,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-12558304",
              kind: "block-cube",
              x: 6.5,
              z: -7.5,
              width: 1,
              depth: 1,
              height: 1,
              rotationY: 0,
            },
            {
              id: "blk-7e9b0e6b",
              kind: "block-cube",
              x: 0.25,
              z: -5.45,
              width: 2.5,
              depth: 0.1,
              height: 2,
              rotationY: 0,
              elevation: 0.5,
            },
          ],
          labels: [
            {
              id: "lbl-3a884bcd",
              text: "Musola",
              x: 0.5,
              z: -7.5,
            },
            {
              id: "lbl-da31dc11",
              text: "Toilet Pria",
              x: -6,
              z: -8,
            },
            {
              id: "lbl-135a6106",
              text: "Toilet Wanita",
              x: 5.5,
              z: -8,
            },
            {
              id: "lbl-6db960b9",
              text: "Alva Office Area",
              x: 0,
              z: 2,
            },
          ],
        },
      ];

      const sampleObjects: PlacedFloorplanObject[] = [];

      return (
        <Box w={"full"}>
          <Floorplan
            defaultFloors={sampleFloors}
            defaultObjects={sampleObjects}
            onFloorsChange={(nextFloors) =>
              console.log("[Floorplan] floors:", nextFloors)
            }
            onObjectsChange={(nextObjects) =>
              console.log("[Floorplan] objects:", nextObjects)
            }
            readOnly={Boolean(props.readOnly)}
            canEditStructure={props.canEditStructure !== false}
            canEditObjects={props.canEditObjects !== false}
            height={"600px"}
          />
        </Box>
      );
    },
  },
};
