// src/features/design-system-docs/config/registry/formula-builder.registry.tsx

import { FormulaBuilder } from "@/design-system/components/formula-builder";
import { FormulaBuilderDemo } from "@/features/design-system-docs/demo/components/formula-builder-demo";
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
          "Daftar tabel referensi (read-only) untuk autocomplete dan simulasi live preview.",
      },
      {
        name: "lookupTablesAction",
        type: "ReactNode",
        description:
          "Slot aksi opsional di tab Tabel Referensi (mis. link shortcut ke halaman Master Tabel Referensi).",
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
};

