// src/features/design-system-docs/demo/components/formula-lookup-table-demo.tsx

"use client";

import { FormulaLookupTableEditor } from "@/design-system/components/formula-builder";
import type { FormulaLookupTable } from "@/design-system/components/formula-builder/types/formula.type";
import { t } from "@/shared/libs/i18n";
import { useState } from "react";

function createInitialTables(): FormulaLookupTable[] {
  return [
    {
      id: "pph21_ter",
      label: t["formula_demo.table_tax_ter_label"](),
      keyColumn: {
        key: "gross_income",
        label: t["formula_demo.table_tax_ter_key_label"](),
      },
      description: t["formula_demo.table_tax_ter_desc"](),
      effectiveFrom: "2026-01-01",
      valueColumns: [
        { key: "ter_a", label: t["formula_demo.table_tax_ter_col_a"]() },
        { key: "ter_b", label: t["formula_demo.table_tax_ter_col_b"]() },
      ],
      rows: [
        { key: 0, values: { ter_a: 0, ter_b: 0 } },
        { key: 5400001, values: { ter_a: 0.02, ter_b: 0.015 } },
        { key: 10050001, values: { ter_a: 0.05, ter_b: 0.03 } },
      ],
    },
  ];
}

export const FormulaLookupTableDemo = (props: { readOnly?: boolean }) => {
  // Props
  const { readOnly = false } = props;

  // States
  const [tables, setTables] =
    useState<FormulaLookupTable[]>(createInitialTables);

  return (
    <FormulaLookupTableEditor
      tables={tables}
      onChange={setTables}
      readOnly={readOnly}
    />
  );
};
