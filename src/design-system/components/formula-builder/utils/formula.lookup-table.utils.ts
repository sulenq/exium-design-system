// src/design-system/components/formula-builder/utils/formula.lookup-table.utils.ts

import type {
  FormulaLookupMatchMode,
  FormulaLookupTable,
} from "@/design-system/components/formula-builder/types/formula.type";
import type {
  FormulaLookupDraftColumn,
  FormulaLookupDraftRow,
} from "@/design-system/components/formula-builder/types/formula-ui.type";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { formatNumber } from "@/shared/utils/formatter/number.formatter";

const IDENTIFIER_KEY_REGEX = /^[a-z][a-z0-9_]*$/;

export function getKeySyntaxError(rawKey: string): string | null {
  if (!rawKey || !IDENTIFIER_KEY_REGEX.test(rawKey)) {
    return t["formula_builder.err_invalid_key"]();
  }
  return null;
}

export function getColumnKeyError(
  rawKey: string,
  otherKeys: string[],
): string | null {
  if (!rawKey) return null;
  if (!IDENTIFIER_KEY_REGEX.test(rawKey)) {
    return t["formula_builder.err_invalid_key"]();
  }
  if (otherKeys.includes(rawKey)) {
    return t["formula_builder.err_duplicate_column_key"]();
  }
  return null;
}

export function toDraftColumns(
  table: FormulaLookupTable,
): FormulaLookupDraftColumn[] {
  return table.valueColumns.map((col, idx) => ({
    id: `col-${idx}-${col.key}`,
    originalKey: col.key,
    key: col.key,
    label: col.label,
    suffix: col.suffix,
  }));
}

export function toDraftRows(
  table: FormulaLookupTable,
  draftCols: FormulaLookupDraftColumn[],
): FormulaLookupDraftRow[] {
  return table.rows.map((row) => ({
    key: row.key,
    label: row.label,
    values: Object.fromEntries(
      draftCols.map((col) => [
        col.id,
        col.originalKey ? (row.values[col.originalKey] ?? 0) : 0,
      ]),
    ),
  }));
}

export function inferMatchMode(
  table: FormulaLookupTable,
): FormulaLookupMatchMode {
  if (table.matchMode) return table.matchMode;
  if (
    !isEmptyArray(table.rows) &&
    table.rows.every((row) => typeof row.key === "number")
  ) {
    return "range";
  }
  return "exact";
}

export function getRangeSuffixByRow(
  rows: Array<{ key: string | number | boolean }>,
  locale: string,
): string[] {
  const numericEntries = rows
    .map((row, idx) => {
      const raw = String(row.key).trim();
      const num = raw === "" ? NaN : Number(raw);
      return Number.isFinite(num) ? { idx, num } : null;
    })
    .filter((item): item is { idx: number; num: number } => item !== null)
    .sort((a, b) => a.num - b.num);

  const suffixes = new Array<string>(rows.length).fill("");
  for (let i = 0; i < numericEntries.length; i += 1) {
    const current = numericEntries[i];
    const next = numericEntries[i + 1];
    if (!next) {
      suffixes[current.idx] = ">= +∞";
    } else if (next.num > current.num) {
      const maxStr = formatNumber(next.num - 1, {
        locale,
        maximumFractionDigits: 4,
      });
      suffixes[current.idx] = `– ${maxStr}`;
    } else {
      suffixes[current.idx] = "";
    }
  }
  return suffixes;
}

export function buildCommittedTable(
  draftId: string,
  draftLabel: string,
  draftMatchMode: FormulaLookupMatchMode,
  draftEffectiveFrom: string | undefined,
  draftDescription: string | undefined,
  draftKeyColKey: string,
  draftKeyColLabel: string,
  draftCols: FormulaLookupDraftColumn[],
  draftRows: FormulaLookupDraftRow[],
): FormulaLookupTable {
  return {
    id: draftId,
    label: draftLabel,
    matchMode: draftMatchMode,
    keyColumn: {
      key: draftKeyColKey,
      label: draftKeyColLabel.trim() || draftKeyColKey,
    },
    ...(draftDescription ? { description: draftDescription } : {}),
    ...(draftEffectiveFrom ? { effectiveFrom: draftEffectiveFrom } : {}),
    valueColumns: draftCols.map((col) => ({
      key: col.key,
      label: col.label.trim() || col.key,
      ...(col.suffix ? { suffix: col.suffix } : {}),
    })),
    rows: draftRows.map((row) => ({
      key: row.key,
      ...(row.label ? { label: row.label } : {}),
      values: Object.fromEntries(
        draftCols.map((col) => [col.key, row.values[col.id] ?? 0]),
      ),
    })),
  };
}

