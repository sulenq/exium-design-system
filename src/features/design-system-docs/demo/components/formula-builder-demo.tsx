// src/features/design-system-docs/demo/components/formula-builder-demo.tsx

"use client";

import { FormulaBuilder } from "@/design-system/components/formula-builder";
import type {
  FormulaLookupTable,
  FormulaVariable,
} from "@/design-system/components/formula-builder/types/formula.type";
import type { FormulaPreset } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { t } from "@/shared/libs/i18n";
import { useLocale } from "@/shared/libs/i18n/locale-provider";
import { useMemo, useState } from "react";

const INITIAL_EXPRESSION =
  'ROUND((base_salary + fixed_allowance) * LOOKUP_TABLE("pph21_ter_a", base_salary + fixed_allowance), 0)';

const INITIAL_ROWS = [
  { min: 0, max: 5400000, value: 0 },
  { min: 5400001, max: 10050000, value: 0.02 },
  { min: 10050001, max: 15100000, value: 0.05 },
  { min: 15100001, max: null, value: 0.1 },
];

export const FormulaBuilderDemo = (props: { readOnly?: boolean }) => {
  // Props
  const { readOnly = false } = props;

  // Contexts
  const { locale } = useLocale();

  // States
  const [expression, setExpression] = useState<string>(INITIAL_EXPRESSION);
  const [tables, setTables] = useState<FormulaLookupTable[]>([
    {
      id: "pph21_ter_a",
      label: t["formula_demo.table_tax_ter_label"](),
      description: t["formula_demo.table_tax_ter_desc"](),
      valueLabel: t["formula_demo.table_tax_ter_value_label"](),
      effectiveFrom: "2026-01-01",
      rows: INITIAL_ROWS,
    },
  ]);

  // Derived Values — keys follow semantic DB column naming; labels follow active locale
  const variables = useMemo<FormulaVariable[]>(() => {
    void locale;
    return [
      {
        key: "base_salary",
        label: t["formula_demo.var_base_salary"](),
        type: "number",
        group: t["formula_demo.group_earnings"](),
        sampleValue: 10000000,
      },
      {
        key: "fixed_allowance",
        label: t["formula_demo.var_fixed_allowance"](),
        type: "number",
        group: t["formula_demo.group_earnings"](),
        sampleValue: 2000000,
      },
      {
        key: "bonus_multiplier",
        label: t["formula_demo.var_bonus_multiplier"](),
        type: "number",
        group: t["formula_demo.group_earnings"](),
        sampleValue: 1,
      },
      {
        key: "is_tax_active",
        label: t["formula_demo.var_is_tax_active"](),
        type: "boolean",
        group: t["formula_demo.group_flags"](),
        sampleValue: true,
      },
    ];
  }, [locale]);

  const localizedTables = useMemo<FormulaLookupTable[]>(() => {
    void locale;
    return tables.map((table) =>
      table.id === "pph21_ter_a"
        ? {
            ...table,
            label: t["formula_demo.table_tax_ter_label"](),
            description: t["formula_demo.table_tax_ter_desc"](),
            valueLabel: t["formula_demo.table_tax_ter_value_label"](),
          }
        : table,
    );
  }, [tables, locale]);

  const presets = useMemo<FormulaPreset[]>(() => {
    void locale;
    return [
      {
        id: "monthly_tax",
        label: t["formula_demo.preset_monthly_tax"](),
        expression: INITIAL_EXPRESSION,
      },
      {
        id: "capped_bpjs",
        label: t["formula_demo.preset_capped_bpjs"](),
        expression:
          "IF(is_tax_active, ROUND(MIN(base_salary + fixed_allowance, 12000000) * 0.01, 0), 0)",
      },
      {
        id: "weighted_bonus",
        label: t["formula_demo.preset_weighted_bonus"](),
        expression:
          "ROUND((base_salary + fixed_allowance) * bonus_multiplier, 0)",
      },
    ];
  }, [locale]);

  return (
    <FormulaBuilder
      value={expression}
      onChange={setExpression}
      variables={variables}
      lookupTables={localizedTables}
      onLookupTablesChange={setTables}
      presets={presets}
      readOnly={readOnly}
    />
  );
};
