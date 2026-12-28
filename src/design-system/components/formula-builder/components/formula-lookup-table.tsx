// src/design-system/components/formula-builder/components/formula-lookup-table.tsx

"use client";

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Input } from "@/design-system/components/input/input/input";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import type {
  FormulaLookupRow,
  FormulaLookupTable,
} from "@/design-system/components/formula-builder/types/formula.type";
import type { FormulaLookupTableEditorProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import { PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { useState } from "react";

function parseOptionalNumber(value: number): number | null {
  return Number.isFinite(value) ? value : null;
}

export const FormulaLookupTableEditor = (
  props: FormulaLookupTableEditorProps,
) => {
  // Props
  const { tables, onChange, readOnly = false } = props;

  // Stores
  const radii = useThemeRadii();

  // States
  const [newTableId, setNewTableId] = useState("");
  const [newTableLabel, setNewTableLabel] = useState("");

  // Handlers
  const updateTable = (tableId: string, rows: FormulaLookupRow[]) => {
    if (!onChange) return;
    onChange(
      tables.map((t: FormulaLookupTable) =>
        t.id === tableId ? { ...t, rows } : t,
      ),
    );
  };

  const handleAddTable = () => {
    if (!onChange) return;
    const cleanId = newTableId
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_");
    if (!cleanId || tables.some((t) => t.id === cleanId)) return;

    onChange([
      ...tables,
      {
        id: cleanId,
        label: newTableLabel.trim() || cleanId,
        effectiveFrom: new Date().toISOString().slice(0, 10),
        rows: [{ min: 0, max: null, value: 0 }],
      },
    ]);
    setNewTableId("");
    setNewTableLabel("");
  };

  const handleRemoveTable = (tableId: string) => {
    if (!onChange) return;
    onChange(tables.filter((t) => t.id !== tableId));
  };

  const handleRowChange = (
    table: FormulaLookupTable,
    rowIndex: number,
    patch: Partial<FormulaLookupRow>,
  ) => {
    const nextRows = table.rows.map((row, idx) =>
      idx === rowIndex ? { ...row, ...patch } : row,
    );
    updateTable(table.id, nextRows);
  };

  const handleAddRow = (table: FormulaLookupTable) => {
    const lastRow = table.rows[table.rows.length - 1];
    const nextMin =
      lastRow?.max !== null && lastRow?.max !== undefined ? lastRow.max : 0;
    updateTable(table.id, [...table.rows, { min: nextMin, max: null, value: 0 }]);
  };

  const handleRemoveRow = (table: FormulaLookupTable, rowIndex: number) => {
    updateTable(
      table.id,
      table.rows.filter((_, idx) => idx !== rowIndex),
    );
  };

  return (
    <VStack gap={3} w={"full"}>
      {!readOnly && onChange && (
        <HStack
          gap={2}
          p={3}
          rounded={radii.container}
          bg={"bg.subtle"}
          align={"center"}
          flexWrap={"wrap"}
        >
          <Input
            flex={1}
            minW={"160px"}
            floatingLabel={false}
            placeholder={t["formula_builder.table_id_placeholder"]()}
            value={newTableId}
            onChange={(e) => setNewTableId(e.target.value)}
          />
          <Input
            flex={1}
            minW={"180px"}
            floatingLabel={false}
            placeholder={t["formula_builder.table_label_placeholder"]()}
            value={newTableLabel}
            onChange={(e) => setNewTableLabel(e.target.value)}
          />
          <Button
            variant={"subtle"}
            disabled={!newTableId.trim()}
            onClick={handleAddTable}
          >
            <AppIcon icon={PlusIcon} />
            {t["formula_builder.add_table"]()}
          </Button>
        </HStack>
      )}

      {isEmptyArray(tables) && (
        <P color={"fg.subtle"} py={8} textAlign={"center"}>
          {t["formula_builder.empty_tables"]()}
        </P>
      )}

      {tables.map((table) => (
        <VStack
          key={table.id}
          gap={4}
          p={4}
          rounded={radii.container}
          bg={"bg.subtle"}
        >
          <HStack justify={"space-between"} align={"center"} gap={3} flexWrap={"wrap"}>
            <VStack gap={1}>
              <HStack align={"center"} gap={2}>
                <P fontWeight={"semibold"}>{table.label}</P>
                <Badge variant={"subtle"} colorPalette={"green"}>
                  {table.id}
                </Badge>
              </HStack>
              {table.description && (
                <P fontSize={"sm"} color={"fg.subtle"}>
                  {table.description}
                </P>
              )}
            </VStack>

            <HStack align={"center"} gap={2}>
              {table.effectiveFrom && (
                <Badge variant={"subtle"} colorPalette={"neutral"}>
                  {t["formula_builder.effective_date"]({
                    date: table.effectiveFrom,
                  })}
                </Badge>
              )}
              {!readOnly && onChange && (
                <IconButton
                  aria-label={`Delete table ${table.id}`}
                  variant={"ghost"}
                  colorPalette={"red"}
                  onClick={() => handleRemoveTable(table.id)}
                >
                  <AppIcon icon={TrashIcon} />
                </IconButton>
              )}
            </HStack>
          </HStack>

          <Separator borderColor={"border.subtle"} />

          <Grid
            templateColumns={
              readOnly
                ? "repeat(3, minmax(0, 1fr))"
                : "repeat(3, minmax(0, 1fr)) 40px"
            }
            gap={3}
            px={1}
            w={"full"}
          >
            <P fontSize={"sm"} fontWeight={"medium"} color={"fg.muted"}>
              {t["formula_builder.min_label"]()}
            </P>
            <P fontSize={"sm"} fontWeight={"medium"} color={"fg.muted"}>
              {t["formula_builder.max_label"]()}
            </P>
            <P fontSize={"sm"} fontWeight={"medium"} color={"fg.muted"}>
              {table.valueLabel ??
                (table.valueSuffix
                  ? `Value (${table.valueSuffix})`
                  : t["formula_builder.value_rate_label"]())}
            </P>
            {!readOnly && <P fontSize={"sm"} color={"transparent"}>{"x"}</P>}
          </Grid>

          <VStack gap={2}>
            {table.rows.map((row, rowIndex) => (
              <Grid
                key={`${table.id}-row-${rowIndex}`}
                templateColumns={
                  readOnly
                    ? "repeat(3, minmax(0, 1fr))"
                    : "repeat(3, minmax(0, 1fr)) 40px"
                }
                gap={3}
                alignItems={"center"}
                w={"full"}
              >
                <NumberInput
                  w={"full"}
                  floatingLabel={false}
                  locale={"id-ID"}
                  formatOptions={{ maximumFractionDigits: 4 }}
                  readOnly={readOnly}
                  placeholder={"-inf"}
                  value={row.min === null ? "" : String(row.min)}
                  onValueChange={(details) =>
                    handleRowChange(table, rowIndex, {
                      min: parseOptionalNumber(details.value),
                    })
                  }
                />
                <NumberInput
                  w={"full"}
                  floatingLabel={false}
                  locale={"id-ID"}
                  formatOptions={{ maximumFractionDigits: 4 }}
                  readOnly={readOnly}
                  placeholder={"+inf"}
                  value={row.max === null ? "" : String(row.max)}
                  onValueChange={(details) =>
                    handleRowChange(table, rowIndex, {
                      max: parseOptionalNumber(details.value),
                    })
                  }
                />
                <NumberInput
                  w={"full"}
                  floatingLabel={false}
                  locale={"id-ID"}
                  formatOptions={{ maximumFractionDigits: 6 }}
                  endElement={table.valueSuffix}
                  readOnly={readOnly}
                  value={String(row.value)}
                  onValueChange={(details) =>
                    handleRowChange(table, rowIndex, {
                      value: Number.isFinite(details.value) ? details.value : 0,
                    })
                  }
                />
                {!readOnly && (
                  <IconButton
                    aria-label={t["formula_builder.remove_row"]()}
                    variant={"ghost"}
                    colorPalette={"red"}
                    onClick={() => handleRemoveRow(table, rowIndex)}
                  >
                    <AppIcon icon={TrashIcon} />
                  </IconButton>
                )}
              </Grid>
            ))}
          </VStack>

          {!readOnly && (
            <Button
              variant={"subtle"}
              colorPalette={"neutral"}
              w={"fit"}
              onClick={() => handleAddRow(table)}
            >
              <AppIcon icon={PlusIcon} />
              {t["formula_builder.add_row"]()}
            </Button>
          )}
        </VStack>
      ))}
    </VStack>
  );
};
