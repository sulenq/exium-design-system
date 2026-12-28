// src/features/design-system-docs/demo/components/formula-builder-demo.tsx

"use client";

import { FormulaBuilder } from "@/design-system/components/formula-builder";
import type {
  FormulaLookupTable,
  FormulaVariable,
} from "@/design-system/components/formula-builder/types/formula.type";
import type { FormulaPreset } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { useState } from "react";

const DEMO_VARIABLES: FormulaVariable[] = [
  {
    key: "base_amount",
    label: "Base Amount",
    type: "number",
    group: "Inputs",
    sampleValue: 10000000,
  },
  {
    key: "allowance",
    label: "Allowance",
    type: "number",
    group: "Inputs",
    sampleValue: 2000000,
  },
  {
    key: "multiplier",
    label: "Multiplier",
    type: "number",
    group: "Inputs",
    sampleValue: 1,
  },
  {
    key: "is_active",
    label: "Active",
    type: "boolean",
    group: "Flags",
    sampleValue: true,
  },
];

const INITIAL_TABLES: FormulaLookupTable[] = [
  {
    id: "tier_rate",
    label: "Tier Rate Table",
    description:
      "Range-based rate lookup table passed as data (ratio decimal: 0,05 = 5%).",
    valueLabel: "Rate (decimal, 0,05 = 5%)",
    effectiveFrom: "2026-01-01",
    rows: [
      { min: 0, max: 5000000, value: 0 },
      { min: 5000001, max: 10000000, value: 0.02 },
      { min: 10000001, max: 15000000, value: 0.05 },
      { min: 15000001, max: null, value: 0.1 },
    ],
  },
];

const DEMO_PRESETS: FormulaPreset[] = [
  {
    id: "tiered_lookup",
    label: "Tiered lookup rate",
    expression:
      'ROUND((base_amount + allowance) * LOOKUP_TABLE("tier_rate", base_amount + allowance), 0)',
  },
  {
    id: "capped_percent",
    label: "Capped 1% calculation",
    expression:
      "IF(is_active, ROUND(MIN(base_amount + allowance, 12000000) * 0.01, 0), 0)",
  },
  {
    id: "weighted_total",
    label: "Weighted total",
    expression: "ROUND((base_amount + allowance) * multiplier, 0)",
  },
];

export const FormulaBuilderDemo = (props: { readOnly?: boolean }) => {
  // Props
  const { readOnly = false } = props;

  // States
  const [expression, setExpression] = useState<string>(
    DEMO_PRESETS[0].expression,
  );
  const [tables, setTables] = useState<FormulaLookupTable[]>(INITIAL_TABLES);

  return (
    <FormulaBuilder
      value={expression}
      onChange={setExpression}
      variables={DEMO_VARIABLES}
      lookupTables={tables}
      onLookupTablesChange={setTables}
      presets={DEMO_PRESETS}
      readOnly={readOnly}
    />
  );
};
