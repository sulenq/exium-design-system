// src/design-system/components/formula-builder/components/formula-lookup-table.tsx

"use client";

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Input } from "@/design-system/components/input/input/input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import type {
  FormulaLookupRow,
  FormulaLookupTable,
} from "@/design-system/components/formula-builder/types/formula.type";
import type { FormulaLookupTableEditorProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import { PlusIcon, TrashIcon } from "@phosphor-icons/react";

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export const FormulaLookupTableEditor = (
  props: FormulaLookupTableEditorProps,
) => {
  // Props
  const { tables, onChange, readOnly = false } = props;

  // Stores
  const radii = useThemeRadii();

  if (isEmptyArray(tables)) {
    return (
      <P fontSize={"sm"} color={"fg.subtle"} py={4} textAlign={"center"}>
        {"No lookup tables configured."}
      </P>
    );
  }

  // Handlers
  const updateTable = (tableId: string, rows: FormulaLookupRow[]) => {
    if (!onChange) return;
    onChange(
      tables.map((t: FormulaLookupTable) =>
        t.id === tableId ? { ...t, rows } : t,
      ),
    );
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
    const nextMin = lastRow?.max !== null && lastRow?.max !== undefined ? lastRow.max : 0;
    updateTable(table.id, [...table.rows, { min: nextMin, max: null, value: 0 }]);
  };

  const handleRemoveRow = (table: FormulaLookupTable, rowIndex: number) => {
    updateTable(
      table.id,
      table.rows.filter((_, idx) => idx !== rowIndex),
    );
  };

  return (
    <VStack gap={4} w={"full"}>
      {tables.map((table) => (
        <VStack
          key={table.id}
          gap={3}
          p={4}
          rounded={radii.component}
          borderWidth={"1px"}
          borderColor={"border.muted"}
          bg={"bg.body"}
        >
          <HStack justify={"space-between"} align={"center"} gap={2}>
            <VStack>
              <HStack align={"center"} gap={2}>
                <P fontSize={"sm"} fontWeight={"semibold"}>
                  {table.label}
                </P>
                <Badge variant={"subtle"} colorPalette={"green"}>
                  {table.id}
                </Badge>
              </HStack>
              {table.description && (
                <P fontSize={"xs"} color={"fg.subtle"}>
                  {table.description}
                </P>
              )}
            </VStack>

            {table.effectiveFrom && (
              <Badge variant={"outline"} colorPalette={"neutral"}>
                {`Effective ${table.effectiveFrom}`}
              </Badge>
            )}
          </HStack>

          <HStack gap={2} px={1}>
            <P flex={1} fontSize={"xs"} fontWeight={"medium"} color={"fg.muted"}>
              {"Min (empty = -inf)"}
            </P>
            <P flex={1} fontSize={"xs"} fontWeight={"medium"} color={"fg.muted"}>
              {"Max (empty = +inf)"}
            </P>
            <P flex={1} fontSize={"xs"} fontWeight={"medium"} color={"fg.muted"}>
              {"Value / Rate"}
            </P>
            {!readOnly && <P w={"36px"} fontSize={"xs"} color={"transparent"}>{"x"}</P>}
          </HStack>

          <VStack gap={2}>
            {table.rows.map((row, rowIndex) => (
              <HStack key={`${table.id}-row-${rowIndex}`} gap={2} align={"center"}>
                <Input
                  flex={1}
                  w={"full"}
                  floatingLabel={false}
                  readOnly={readOnly}
                  placeholder={"-inf"}
                  value={row.min === null ? "" : String(row.min)}
                  onChange={(e) =>
                    handleRowChange(table, rowIndex, {
                      min: parseOptionalNumber(e.target.value),
                    })
                  }
                />
                <Input
                  flex={1}
                  w={"full"}
                  floatingLabel={false}
                  readOnly={readOnly}
                  placeholder={"+inf"}
                  value={row.max === null ? "" : String(row.max)}
                  onChange={(e) =>
                    handleRowChange(table, rowIndex, {
                      max: parseOptionalNumber(e.target.value),
                    })
                  }
                />
                <Input
                  flex={1}
                  w={"full"}
                  floatingLabel={false}
                  readOnly={readOnly}
                  type={"number"}
                  step={"any"}
                  value={String(row.value)}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    handleRowChange(table, rowIndex, {
                      value: Number.isFinite(num) ? num : 0,
                    });
                  }}
                />
                {!readOnly && (
                  <IconButton
                    aria-label={"Remove row"}
                    variant={"ghost"}
                    colorPalette={"red"}
                    onClick={() => handleRemoveRow(table, rowIndex)}
                  >
                    <AppIcon icon={TrashIcon} />
                  </IconButton>
                )}
              </HStack>
            ))}
          </VStack>

          {!readOnly && (
            <Button
              variant={"outline"}
              colorPalette={"neutral"}
              w={"fit"}
              onClick={() => handleAddRow(table)}
            >
              <AppIcon icon={PlusIcon} />
              {"Add row"}
            </Button>
          )}
        </VStack>
      ))}
    </VStack>
  );
};

