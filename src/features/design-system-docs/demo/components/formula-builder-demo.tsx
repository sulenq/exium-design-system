// src/features/design-system-docs/demo/components/formula-builder-demo.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
import { FormulaBuilder } from "@/design-system/components/formula-builder";
import type {
  FormulaLookupTable,
  FormulaVariable,
} from "@/design-system/components/formula-builder/types/formula.type";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { useState } from "react";

const DEMO_VARIABLES: FormulaVariable[] = [
  {
    key: "base_salary",
    label: "Gaji Pokok",
    type: "number",
    group: "Penghasilan",
    sampleValue: 10000000,
  },
  {
    key: "allowance",
    label: "Tunjangan Tetap",
    type: "number",
    group: "Penghasilan",
    sampleValue: 2000000,
  },
  {
    key: "bonus",
    label: "Bonus / Insentif",
    type: "number",
    group: "Penghasilan",
    sampleValue: 0,
  },
  {
    key: "gross",
    label: "Penghasilan Bruto",
    type: "number",
    group: "Pajak & BPJS",
    sampleValue: 12000000,
  },
  {
    key: "pkp_annual",
    label: "PKP Tahunan",
    type: "number",
    group: "Pajak & BPJS",
    sampleValue: 100000000,
  },
  {
    key: "ot_hours",
    label: "Jam Lembur",
    type: "number",
    group: "Kehadiran",
    sampleValue: 3,
  },
  {
    key: "worked_days",
    label: "Hari Hadir",
    type: "number",
    group: "Kehadiran",
    sampleValue: 18,
  },
  {
    key: "working_days",
    label: "Hari Kerja Bulan",
    type: "number",
    group: "Kehadiran",
    sampleValue: 22,
  },
  {
    key: "is_bpjs_active",
    label: "Peserta BPJS",
    type: "boolean",
    group: "Pajak & BPJS",
    sampleValue: true,
  },
];

const INITIAL_TABLES: FormulaLookupTable[] = [
  {
    id: "ter_a",
    label: "Tarif Efektif Rata-Rata (TER A - Contoh)",
    description:
      "Simulasi tarif pajak bulanan kategori A. Edit nilai langsung untuk mengikuti regulasi terbaru.",
    effectiveFrom: "2024-01-01",
    rows: [
      { min: 0, max: 5400000, value: 0 },
      { min: 5400001, max: 6200000, value: 0.005 },
      { min: 6200001, max: 7500000, value: 0.0125 },
      { min: 7500001, max: 10050000, value: 0.02 },
      { min: 10050001, max: 15100000, value: 0.05 },
      { min: 15100001, max: 25000000, value: 0.09 },
      { min: 25000001, max: null, value: 0.14 },
    ],
  },
  {
    id: "pph_progresif",
    label: "Layer Pajak Progresif (Pasal 17)",
    description:
      "Tarif pajak tahunan progresif kumulatif per lapisan PKP.",
    effectiveFrom: "2022-01-01",
    rows: [
      { min: 0, max: 60000000, value: 0.05 },
      { min: 60000000, max: 250000000, value: 0.15 },
      { min: 250000000, max: 500000000, value: 0.25 },
      { min: 500000000, max: 5000000000, value: 0.3 },
      { min: 5000000000, max: null, value: 0.35 },
    ],
  },
];

const PRESETS = [
  {
    id: "ter",
    label: "PPh 21 TER",
    description: "Pajak bulanan memakai Lookup Table kategori A.",
    expression: 'ROUND(gross * LOOKUP_TABLE("ter_a", gross), 0)',
    baseline: 550000,
  },
  {
    id: "progresif",
    label: "PPh 21 Progresif",
    description: "Pajak tahunan progresif kumulatif per lapisan PKP.",
    expression: 'ROUND(BRACKET_PROGRESSIVE("pph_progresif", pkp_annual), 0)',
    baseline: 9000000,
  },
  {
    id: "bpjs",
    label: "BPJS Kesehatan",
    description: "Potongan 1% karyawan dengan batas upah maksimal 12.000.000.",
    expression: "IF(is_bpjs_active, ROUND(MIN(gross, 12000000) * 0.01, 0), 0)",
    baseline: 100000,
  },
  {
    id: "lembur",
    label: "Lembur",
    description:
      "Simulasi lembur: jam pertama 1.5x, jam berikutnya 2x dari upah/jam (1/173).",
    expression:
      "ROUND(((base_salary + allowance) / 173) * (MIN(ot_hours, 1) * 1.5 + MAX(ot_hours - 1, 0) * 2), 0)",
    baseline: null,
  },
  {
    id: "prorata",
    label: "Prorata Gaji",
    description: "Gaji proporsional berdasarkan rasio hari hadir.",
    expression: "ROUND(base_salary * (worked_days / working_days), 0)",
    baseline: null,
  },
] as const;

const formatIDR = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(value);

export const FormulaBuilderDemo = (props: { readOnly?: boolean }) => {
  // Props
  const { readOnly = false } = props;

  // States
  const [activePresetId, setActivePresetId] = useState<string>(PRESETS[0].id);
  const [expression, setExpression] = useState<string>(PRESETS[0].expression);
  const [tables, setTables] = useState<FormulaLookupTable[]>(INITIAL_TABLES);

  // Derived Values
  const activePreset =
    PRESETS.find((p) => p.id === activePresetId) ?? PRESETS[0];

  return (
    <VStack gap={4} w={"full"}>
      <VStack gap={2}>
        <HStack gap={2} flexWrap={"wrap"}>
          {PRESETS.map((preset) => (
            <Button
              key={preset.id}
              variant={activePresetId === preset.id ? "solid" : "outline"}
              colorPalette={activePresetId === preset.id ? undefined : "neutral"}
              onClick={() => {
                setActivePresetId(preset.id);
                setExpression(preset.expression);
              }}
            >
              {preset.label}
            </Button>
          ))}
        </HStack>
        <P fontSize={"xs"} color={"fg.subtle"}>
          {activePreset.description}
        </P>
      </VStack>

      <FormulaBuilder
        value={expression}
        onChange={setExpression}
        variables={DEMO_VARIABLES}
        lookupTables={tables}
        onLookupTablesChange={setTables}
        baselineValue={activePreset.baseline}
        readOnly={readOnly}
        formatNumber={formatIDR}
      />
    </VStack>
  );
};

