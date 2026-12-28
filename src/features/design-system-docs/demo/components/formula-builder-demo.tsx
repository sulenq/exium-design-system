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
  'ROUND((base_amount + allowance) * LOOKUP_TABLE("tier_rate", base_amount + allowance), 0)';

const INITIAL_ROWS = [
  { min: 0, max: 5000000, value: 0 },
  { min: 5000001, max: 10000000, value: 0.02 },
  { min: 10000001, max: 15000000, value: 0.05 },
  { min: 15000001, max: null, value: 0.1 },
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
      id: "tier_rate",
      label: t["formula_demo.table_tier_rate_label"](),
      description: t["formula_demo.table_tier_rate_desc"](),
      valueLabel: t["formula_demo.table_tier_rate_value_label"](),
      effectiveFrom: "2026-01-01",
      rows: INITIAL_ROWS,
    },
  ]);

  // Derived Values — keys stay canonical & invariant; only display labels follow locale
  const variables = useMemo<FormulaVariable[]>(() => {
    void locale;
    return [
      {
        key: "base_amount",
        label: t["formula_demo.var_base_amount"](),
        type: "number",
        group: t["formula_demo.group_inputs"](),
        sampleValue: 10000000,
      },
      {
        key: "allowance",
        label: t["formula_demo.var_allowance"](),
        type: "number",
        group: t["formula_demo.group_inputs"](),
        sampleValue: 2000000,
      },
      {
        key: "multiplier",
        label: t["formula_demo.var_multiplier"](),
        type: "number",
        group: t["formula_demo.group_inputs"](),
        sampleValue: 1,
      },
      {
        key: "is_active",
        label: t["formula_demo.var_is_active"](),
        type: "boolean",
        group: t["formula_demo.group_flags"](),
        sampleValue: true,
      },
    ];
  }, [locale]);

  const localizedTables = useMemo<FormulaLookupTable[]>(() => {
    void locale;
    return tables.map((table) =>
      table.id === "tier_rate"
        ? {
            ...table,
            label: t["formula_demo.table_tier_rate_label"](),
            description: t["formula_demo.table_tier_rate_desc"](),
            valueLabel: t["formula_demo.table_tier_rate_value_label"](),
          }
        : table,
    );
  }, [tables, locale]);

  const presets = useMemo<FormulaPreset[]>(() => {
    void locale;
    return [
      {
        id: "tiered_lookup",
        label: t["formula_demo.preset_tiered_lookup"](),
        expression: INITIAL_EXPRESSION,
      },
      {
        id: "capped_percent",
        label: t["formula_demo.preset_capped_percent"](),
        expression:
          "IF(is_active, ROUND(MIN(base_amount + allowance, 12000000) * 0.01, 0), 0)",
      },
      {
        id: "weighted_total",
        label: t["formula_demo.preset_weighted_total"](),
        expression: "ROUND((base_amount + allowance) * multiplier, 0)",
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
