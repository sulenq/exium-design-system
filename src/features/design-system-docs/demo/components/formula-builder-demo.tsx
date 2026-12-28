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
  'ROUND((base_salary + fixed_allowance) * VLOOKUP(base_salary + fixed_allowance, "pph21_ter", "ter_a"), 0)';

const TER_ROWS = [
  { min: 0, max: 5400000, values: { ter_a: 0, ter_b: 0 } },
  { min: 5400001, max: 10050000, values: { ter_a: 0.02, ter_b: 0.015 } },
  { min: 10050001, max: 15100000, values: { ter_a: 0.05, ter_b: 0.03 } },
  { min: 15100001, max: null, values: { ter_a: 0.1, ter_b: 0.07 } },
];

const PROGRESSIVE_ROWS = [
  { min: 0, max: 60000000, value: 0.05 },
  { min: 60000000, max: 250000000, value: 0.15 },
  { min: 250000000, max: 500000000, value: 0.25 },
  { min: 500000000, max: 5000000000, value: 0.3 },
  { min: 5000000000, max: null, value: 0.35 },
];

const PTKP_ROWS = [
  { key: "TK/0", value: 54000000 },
  { key: "K/0", value: 58500000 },
  { key: "K/1", value: 63000000 },
  { key: "K/2", value: 67500000 },
  { key: "K/3", value: 72000000 },
];

export const FormulaBuilderDemo = (props: { readOnly?: boolean }) => {
  // Props
  const { readOnly = false } = props;

  // Contexts
  const { locale } = useLocale();

  // States
  const [expression, setExpression] = useState<string>(INITIAL_EXPRESSION);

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
        key: "annual_taxable_income",
        label: t["formula_demo.var_annual_taxable_income"](),
        type: "number",
        group: t["formula_demo.group_tax"](),
        sampleValue: 100000000,
      },
      {
        key: "is_bpjs_active",
        label: t["formula_demo.var_is_bpjs_active"](),
        type: "boolean",
        group: t["formula_demo.group_tax"](),
        sampleValue: true,
      },
      {
        key: "ptkp_status",
        label: t["formula_demo.var_ptkp_status"](),
        type: "string",
        group: t["formula_demo.group_tax"](),
        sampleValue: "TK/0",
      },
      {
        key: "overtime_hours",
        label: t["formula_demo.var_overtime_hours"](),
        type: "number",
        group: t["formula_demo.group_attendance"](),
        sampleValue: 3,
      },
      {
        key: "worked_days",
        label: t["formula_demo.var_worked_days"](),
        type: "number",
        group: t["formula_demo.group_attendance"](),
        sampleValue: 18,
      },
      {
        key: "working_days",
        label: t["formula_demo.var_working_days"](),
        type: "number",
        group: t["formula_demo.group_attendance"](),
        sampleValue: 22,
      },
    ];
  }, [locale]);

  const localizedTables = useMemo<FormulaLookupTable[]>(() => {
    void locale;
    return [
      {
        id: "pph21_ter",
        label: t["formula_demo.table_tax_ter_label"](),
        description: t["formula_demo.table_tax_ter_desc"](),
        effectiveFrom: "2026-01-01",
        valueColumns: [
          { key: "ter_a", label: t["formula_demo.table_tax_ter_col_a"]() },
          { key: "ter_b", label: t["formula_demo.table_tax_ter_col_b"]() },
        ],
        rows: TER_ROWS,
      },
      {
        id: "pph21_progresif",
        label: t["formula_demo.table_tax_prog_label"](),
        description: t["formula_demo.table_tax_prog_desc"](),
        valueLabel: t["formula_demo.table_tax_prog_value_label"](),
        effectiveFrom: "2022-01-01",
        rows: PROGRESSIVE_ROWS,
      },
      {
        id: "ptkp_table",
        label: t["formula_demo.table_ptkp_label"](),
        description: t["formula_demo.table_ptkp_desc"](),
        mode: "exact",
        keyLabel: t["formula_demo.table_ptkp_key_label"](),
        valueLabel: t["formula_demo.table_ptkp_value_label"](),
        effectiveFrom: "2016-01-01",
        rows: PTKP_ROWS,
      },
    ];
  }, [locale]);

  const presets = useMemo<FormulaPreset[]>(() => {
    void locale;
    return [
      {
        id: "monthly_tax",
        label: t["formula_demo.preset_monthly_tax"](),
        description: t["formula_demo.preset_monthly_tax_desc"](),
        expression: INITIAL_EXPRESSION,
      },
      {
        id: "progressive_tax",
        label: t["formula_demo.preset_progressive_tax"](),
        description: t["formula_demo.preset_progressive_tax_desc"](),
        expression:
          'ROUND(BRACKET_PROGRESSIVE("pph21_progresif", annual_taxable_income), 0)',
      },
      {
        id: "capped_bpjs",
        label: t["formula_demo.preset_capped_bpjs"](),
        description: t["formula_demo.preset_capped_bpjs_desc"](),
        expression:
          "IF(is_bpjs_active, ROUND(MIN(base_salary + fixed_allowance, 12000000) * 0.01, 0), 0)",
      },
      {
        id: "overtime",
        label: t["formula_demo.preset_overtime"](),
        description: t["formula_demo.preset_overtime_desc"](),
        expression:
          "ROUND(((base_salary + fixed_allowance) / 173) * (MIN(overtime_hours, 1) * 1.5 + MAX(overtime_hours - 1, 0) * 2), 0)",
      },
      {
        id: "prorate",
        label: t["formula_demo.preset_prorate"](),
        description: t["formula_demo.preset_prorate_desc"](),
        expression: "ROUND(base_salary * (worked_days / working_days), 0)",
      },
      {
        id: "weighted_bonus",
        label: t["formula_demo.preset_weighted_bonus"](),
        description: t["formula_demo.preset_weighted_bonus_desc"](),
        expression:
          "ROUND((base_salary + fixed_allowance) * bonus_multiplier, 0)",
      },
      {
        id: "ptkp_exact_lookup",
        label: t["formula_demo.preset_ptkp_lookup"](),
        description: t["formula_demo.preset_ptkp_lookup_desc"](),
        expression:
          'MAX(annual_taxable_income - VLOOKUP(ptkp_status, "ptkp_table"), 0)',
      },
    ];
  }, [locale]);

  return (
    <FormulaBuilder
      value={expression}
      onChange={setExpression}
      variables={variables}
      lookupTables={localizedTables}
      presets={presets}
      readOnly={readOnly}
    />
  );
};
