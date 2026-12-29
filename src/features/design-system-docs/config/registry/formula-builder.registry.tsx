// src/features/design-system-docs/config/registry/formula-builder.registry.tsx

import {
  FormulaBuilder,
  FormulaLookupTableEditor,
} from "@/design-system/components/formula-builder";
import { FormulaBuilderDemo } from "@/features/design-system-docs/demo/components/formula-builder-demo";
import { FormulaLookupTableDemo } from "@/features/design-system-docs/demo/components/formula-lookup-table-demo";
import type { ComponentDocSpec } from "@/features/design-system-docs/types/ds-docs-spec.type";

export const FORMULA_BUILDER_DOCS: Record<string, ComponentDocSpec> = {
  formula_builder: {
    key: "formula_builder",
    title: "FormulaBuilder",
    category: "Inputs",
    description:
      "Builder rumus adaptif berbasis AST aman (tanpa eval) dengan syntax highlight, autocomplete variabel/fungsi/tabel, simulasi live breakdown, dan editor lookup table berjenjang untuk kebutuhan regulasi yang dinamis.",
    importPath:
      'import { FormulaBuilder } from "@/design-system/components/formula-builder";',
    component: FormulaBuilder,
    defaultProps: { readOnly: false },
    propsSpec: [
      {
        name: "value / onChange",
        type: "string",
        description: "Ekspresi rumus aktif (controlled atau uncontrolled).",
      },
      {
        name: "variables",
        type: "FormulaVariable[]",
        description:
          "Daftar variabel bertipe (number, string, boolean) lengkap dengan group & sampleValue.",
      },
      {
        name: "lookupTables",
        type: "FormulaLookupTable[]",
        description:
          "Daftar tabel lookup (read-only) untuk autocomplete dan simulasi live preview.",
      },
      {
        name: "lookupTablesAction",
        type: "ReactNode",
        description:
          "Slot aksi opsional di tab Tabel Lookup (mis. link shortcut ke halaman Master Tabel Lookup).",
      },
      {
        name: "presets",
        type: "FormulaPreset[]",
        description:
          "Daftar template rumus opsional yang ditampilkan di dropdown toolbar atas (dapat di-undo).",
      },
      {
        name: "baselineValue",
        type: "number | null",
        description:
          "Nilai pembanding opsional untuk menampilkan selisih (delta) terhadap versi sebelumnya.",
      },
      {
        name: "readOnly",
        type: "boolean",
        defaultValue: false,
        description: "Mode baca saja untuk editor dan lookup table.",
        controlKind: "boolean",
      },
    ],
    renderPlayground: (props) => (
      <FormulaBuilderDemo readOnly={Boolean(props.readOnly)} />
    ),
  },

  formula_lookup_table_editor: {
    key: "formula_lookup_table_editor",
    title: "FormulaLookupTableEditor",
    category: "Inputs",
    description:
      "Komponen CRUD tabel lookup berbasis key-value (keyColumn + valueColumns wajib) untuk dipakai di menu Master Tabel Lookup. FormulaBuilder menampilkannya dalam mode read-only.",
    importPath:
      'import { FormulaLookupTableEditor } from "@/design-system/components/formula-builder";',
    component: FormulaLookupTableEditor,
    defaultProps: { readOnly: false },
    propsSpec: [
      {
        name: "table",
        type: "FormulaLookupTable",
        description:
          "Satu tabel lookup aktif yang ditampilkan atau diedit (wajib memiliki keyColumn, valueColumns, dan rows[].values).",
      },
      {
        name: "onChange",
        type: "(nextTable: FormulaLookupTable, renameSpec: FormulaLookupRenameSpec) => void",
        description:
          "Dipanggil saat tombol Simpan diklik. Menyertakan renameSpec (oldTableId, newTableId, renamedColumns) untuk migrasi rumus aktif via renameFormulaLookupRefs().",
      },
      {
        name: "onDelete",
        type: "() => void",
        description:
          "Callback opsional untuk tombol hapus tabel (otomatis disabled jika canDelete={false}).",
      },
      {
        name: "canDelete",
        type: "boolean",
        defaultValue: true,
        description:
          "Set false jika tabel masih dipakai rumus aktif agar tidak bisa dihapus.",
      },
      {
        name: "lockedColumnKeys",
        type: "string[]",
        description:
          "Daftar key kolom yang sedang dipakai rumus aktif (tombol hapus kolom tersebut dikunci).",
      },
      {
        name: "readOnly",
        type: "boolean",
        defaultValue: false,
        description:
          "Jika true, menampilkan tabel baca saja menggunakan DataViewTable.",
        controlKind: "boolean",
      },
    ],
    renderPlayground: (props) => (
      <FormulaLookupTableDemo readOnly={Boolean(props.readOnly)} />
    ),
  },
};
