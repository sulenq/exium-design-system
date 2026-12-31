// src/design-system/components/formula-builder/hooks/use-formula-lookup-draft.ts

import type {
  FormulaLookupColumnRename,
  FormulaLookupMatchMode,
  FormulaLookupRenameSpec,
} from "@/design-system/components/formula-builder/types/formula.type";
import type {
  FormulaLookupDraftColumn,
  FormulaLookupDraftRow,
  UseFormulaLookupDraftOptions,
} from "@/design-system/components/formula-builder/types/formula-ui.type";
import {
  buildCommittedTable,
  getColumnKeyError,
  getKeySyntaxError,
  getRangeSuffixByRow,
  inferMatchMode,
  toDraftColumns,
  toDraftRows,
} from "@/design-system/components/formula-builder/utils/formula.lookup-table.utils";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { useMemo, useRef, useState } from "react";

export function useFormulaLookupDraft(options: UseFormulaLookupDraftOptions) {
  // Options
  const { table, onChange, numberFormat } = options;

  // Refs
  const nextColSeqRef = useRef(0);

  // States (local draft; only committed when clicking Save)
  const [draftId, setDraftId] = useState(table.id);
  const [draftLabel, setDraftLabel] = useState(table.label);
  const [draftMatchMode, setDraftMatchMode] = useState<FormulaLookupMatchMode>(
    () => inferMatchMode(table),
  );
  const [draftEffectiveFrom, setDraftEffectiveFrom] = useState(
    table.effectiveFrom,
  );
  const [draftDescription, setDraftDescription] = useState(
    table.description ?? "",
  );
  const [draftKeyColKey, setDraftKeyColKey] = useState(table.keyColumn.key);
  const [draftKeyColLabel, setDraftKeyColLabel] = useState(
    table.keyColumn.label,
  );
  const [draftCols, setDraftCols] = useState<FormulaLookupDraftColumn[]>(() =>
    toDraftColumns(table),
  );
  const [draftRows, setDraftRows] = useState<FormulaLookupDraftRow[]>(() =>
    toDraftRows(table, toDraftColumns(table)),
  );
  const [newColKey, setNewColKey] = useState("");
  const [newColLabel, setNewColLabel] = useState("");

  // Derived Values
  const tableIdError = getKeySyntaxError(draftId);
  const keyColError = getColumnKeyError(
    draftKeyColKey,
    draftCols.map((c) => c.key),
  );
  const colErrorsById = useMemo(() => {
    const errors: Record<string, string | null> = {};
    for (const col of draftCols) {
      const otherKeys = [
        draftKeyColKey,
        ...draftCols.filter((c) => c.id !== col.id).map((c) => c.key),
      ];
      errors[col.id] =
        getKeySyntaxError(col.key) ??
        (otherKeys.includes(col.key)
          ? t["formula_builder.err_duplicate_column_key"]()
          : null);
    }
    return errors;
  }, [draftCols, draftKeyColKey]);

  const hasValidationErrors =
    Boolean(tableIdError) ||
    Boolean(keyColError) ||
    draftCols.some((col) => Boolean(colErrorsById[col.id]));

  const newColExistingKeys = [draftKeyColKey, ...draftCols.map((c) => c.key)];
  const newColKeyError = getColumnKeyError(newColKey, newColExistingKeys);
  const canAddColumn = Boolean(newColKey) && !newColKeyError;

  const committedCandidate = useMemo(
    () =>
      buildCommittedTable(
        draftId,
        draftLabel,
        draftMatchMode,
        draftEffectiveFrom,
        draftDescription.trim() || undefined,
        draftKeyColKey,
        draftKeyColLabel,
        draftCols,
        draftRows,
      ),
    [
      draftId,
      draftLabel,
      draftMatchMode,
      draftEffectiveFrom,
      draftDescription,
      draftKeyColKey,
      draftKeyColLabel,
      draftCols,
      draftRows,
    ],
  );

  const rangeSuffixes = useMemo(
    () =>
      draftMatchMode === "range"
        ? getRangeSuffixByRow(draftRows, numberFormat)
        : [],
    [draftMatchMode, draftRows, numberFormat],
  );

  const isNumericKeyColumn = useMemo(() => {
    if (!isEmptyArray(draftRows)) {
      const hasNumber = draftRows.some((row) => typeof row.key === "number");
      const allNumberOrEmpty = draftRows.every(
        (row) => typeof row.key === "number" || String(row.key).trim() === "",
      );
      if (hasNumber && allNumberOrEmpty) return true;
      if (!allNumberOrEmpty) return false;
    }
    return (
      !isEmptyArray(table.rows) &&
      table.rows.every((row) => typeof row.key === "number")
    );
  }, [draftRows, table.rows]);

  const duplicateRowKeySet = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of draftRows) {
      const normalized = String(row.key).trim();
      if (!normalized) continue;
      counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
    }
    const dups = new Set<string>();
    for (const [k, count] of counts.entries()) {
      if (count > 1) dups.add(k);
    }
    return dups;
  }, [draftRows]);

  const hasDuplicateRowKeys = duplicateRowKeySet.size > 0;

  const isDirty = useMemo(
    () => JSON.stringify(committedCandidate) !== JSON.stringify(table),
    [committedCandidate, table],
  );

  // Handlers
  const handleReset = () => {
    const nextCols = toDraftColumns(table);
    setDraftId(table.id);
    setDraftLabel(table.label);
    setDraftMatchMode(inferMatchMode(table));
    setDraftEffectiveFrom(table.effectiveFrom);
    setDraftDescription(table.description ?? "");
    setDraftKeyColKey(table.keyColumn.key);
    setDraftKeyColLabel(table.keyColumn.label);
    setDraftCols(nextCols);
    setDraftRows(toDraftRows(table, nextCols));
    setNewColKey("");
    setNewColLabel("");
  };

  const handleSave = () => {
    if (!onChange || hasValidationErrors) return;

    const renamedColumns: FormulaLookupColumnRename[] = draftCols
      .filter((col) => col.originalKey !== null && col.originalKey !== col.key)
      .map((col) => ({
        oldKey: col.originalKey!,
        newKey: col.key,
      }));

    const renameSpec: FormulaLookupRenameSpec = {
      oldTableId: table.id,
      newTableId: committedCandidate.id,
      renamedColumns,
    };

    onChange(committedCandidate, renameSpec);

    // Promote saved keys to originalKey so subsequent renames diff from the latest saved state.
    setDraftCols((prev) =>
      prev.map((col) => ({ ...col, originalKey: col.key })),
    );
  };

  const handleRowKeyChange = (rowIndex: number, nextKey: string | number) => {
    setDraftRows((prev) =>
      prev.map((row, idx) =>
        idx === rowIndex ? { ...row, key: nextKey } : row,
      ),
    );
  };

  const handleRowCellChange = (
    rowIndex: number,
    colId: string,
    nextNumber: number,
  ) => {
    const safeNumber = Number.isFinite(nextNumber) ? nextNumber : 0;
    setDraftRows((prev) =>
      prev.map((row, idx) =>
        idx === rowIndex
          ? {
              ...row,
              values: {
                ...row.values,
                [colId]: safeNumber,
              },
            }
          : row,
      ),
    );
  };

  const handleAddRow = () => {
    const newRow: FormulaLookupDraftRow = {
      key: "",
      values: Object.fromEntries(draftCols.map((col) => [col.id, 0])),
    };
    setDraftRows((prev) => [...prev, newRow]);
  };

  const handleRemoveRow = (rowIndex: number) => {
    setDraftRows((prev) => prev.filter((_, idx) => idx !== rowIndex));
  };

  const handleColumnPatch = (
    colId: string,
    patch: Partial<Pick<FormulaLookupDraftColumn, "key" | "label">>,
  ) => {
    setDraftCols((prev) =>
      prev.map((col) => (col.id === colId ? { ...col, ...patch } : col)),
    );
  };

  const handleAddColumn = () => {
    if (!canAddColumn) return;

    nextColSeqRef.current += 1;
    const newColId = `col-new-${nextColSeqRef.current}`;
    const colLabel = newColLabel.trim() || newColKey;

    setDraftCols((prev) => [
      ...prev,
      {
        id: newColId,
        originalKey: null,
        key: newColKey,
        label: colLabel,
      },
    ]);
    setDraftRows((prev) =>
      prev.map((row) => ({
        ...row,
        values: {
          ...row.values,
          [newColId]: 0,
        },
      })),
    );
    setNewColKey("");
    setNewColLabel("");
  };

  const handleRemoveColumn = (
    col: FormulaLookupDraftColumn,
    lockedColSet: Set<string>,
  ) => {
    if (draftCols.length <= 1) return;
    if (col.originalKey && lockedColSet.has(col.originalKey)) return;

    setDraftCols((prev) => prev.filter((item) => item.id !== col.id));
    setDraftRows((prev) =>
      prev.map((row) => {
        const nextValues = { ...row.values };
        delete nextValues[col.id];
        return { ...row, values: nextValues };
      }),
    );
  };

  return {
    draftId,
    draftLabel,
    draftMatchMode,
    draftEffectiveFrom,
    draftDescription,
    draftKeyColKey,
    draftKeyColLabel,
    draftCols,
    draftRows,
    newColKey,
    newColLabel,
    tableIdError,
    keyColError,
    colErrorsById,
    hasValidationErrors,
    newColKeyError,
    canAddColumn,
    rangeSuffixes,
    isNumericKeyColumn,
    duplicateRowKeySet,
    hasDuplicateRowKeys,
    isDirty,
    setDraftId,
    setDraftLabel,
    setDraftMatchMode,
    setDraftEffectiveFrom,
    setDraftDescription,
    setDraftKeyColKey,
    setDraftKeyColLabel,
    setNewColKey,
    setNewColLabel,
    handleReset,
    handleSave,
    handleRowKeyChange,
    handleRowCellChange,
    handleAddRow,
    handleRemoveRow,
    handleColumnPatch,
    handleAddColumn,
    handleRemoveColumn,
  };
}

