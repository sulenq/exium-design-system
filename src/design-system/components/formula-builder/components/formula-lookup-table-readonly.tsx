// src/design-system/components/formula-builder/components/formula-lookup-table-readonly.tsx

import { ClipboardButton } from "@/design-system/components/data-display/clipboard/clipboard-button";
import { DataViewTable } from "@/design-system/components/data-display/data-view/data-view-table";
import type {
  FormattedListItem,
  FormattedTableHeader,
} from "@/design-system/components/data-display/data-view/data-view-table.type";
import type { FormulaLookupRow } from "@/design-system/components/formula-builder/types/formula.type";
import type { FormulaLookupTableReadOnlyProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import {
  getRangeSuffixByRow,
  inferMatchMode,
} from "@/design-system/components/formula-builder/utils/formula.lookup-table.utils";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useAppConfigStore } from "@/design-system/stores/app-config-store";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { formatNumber } from "@/shared/utils/formatter/number.formatter";
import { useMemo } from "react";

export const FormulaLookupTableReadOnly = (
  props: FormulaLookupTableReadOnlyProps,
) => {
  // Props
  const { table } = props;

  // Stores
  const numberFormat = useAppConfigStore((s) => s.numberFormat);

  // Derived Values (1 useMemo implicit return per DataViewTable pattern)
  const matchMode = inferMatchMode(table);
  const isRangeMode = matchMode === "range";

  const dataList = useMemo(() => {
    const isNumericKeys =
      !isEmptyArray(table.rows) &&
      table.rows.every((row) => typeof row.key === "number");
    const keyAlign = isRangeMode ? "start" : isNumericKeys ? "end" : "start";
    const rangeSuffixes = isRangeMode
      ? getRangeSuffixByRow(table.rows, numberFormat)
      : [];
    const columns = table.valueColumns;
    const headers: FormattedTableHeader[] = [
      {
        th: (
          <HStack
            align={"center"}
            gap={2}
            justify={keyAlign === "end" ? "end" : "start"}
            minW={0}
          >
            <VStack align={keyAlign} minW={0} gap={0.5}>
              <P
                fontSize={"sm"}
                fontWeight={"medium"}
                color={"fg"}
                lineClamp={1}
              >
                {table.keyColumn.label || table.keyColumn.key}
              </P>

              {table.keyColumn.label &&
                table.keyColumn.label !== table.keyColumn.key && (
                  <P
                    fontSize={"xs"}
                    fontFamily={"mono"}
                    fontWeight={"normal"}
                    color={"fg.subtle"}
                    lineClamp={1}
                  >
                    {table.keyColumn.key}
                  </P>
                )}
            </VStack>

            <ClipboardButton
              value={table.keyColumn.key}
              size={"2xs"}
              aria-label={table.keyColumn.key}
              flexShrink={0}
            />
          </HStack>
        ),
        align: keyAlign,
      },
      ...columns.map((col) => ({
        th: (
          <HStack align={"center"} gap={2} justify={"end"} minW={0}>
            <VStack align={"end"} minW={0} gap={0.5}>
              <P
                fontSize={"sm"}
                fontWeight={"medium"}
                color={"fg"}
                lineClamp={1}
              >
                {col.label || col.key}
              </P>

              {col.label && col.label !== col.key && (
                <P
                  fontSize={"xs"}
                  fontFamily={"mono"}
                  fontWeight={"normal"}
                  color={"fg.subtle"}
                  lineClamp={1}
                >
                  {col.key}
                </P>
              )}
            </VStack>

            <ClipboardButton
              value={col.key}
              size={"2xs"}
              aria-label={col.key}
              flexShrink={0}
            />
          </HStack>
        ),
        align: "end" as const,
      })),
    ];

    const items: FormattedListItem<FormulaLookupRow>[] = table.rows.map(
      (row, idx) => {
        const rangeSuffix = rangeSuffixes[idx];
        return {
          id: `${table.id}-row-${idx}`,
          data: row,
          columns: [
            {
              key: "key",
              value: typeof row.key === "number" ? row.key : String(row.key),
              align: keyAlign,
              dataType: isNumericKeys ? "number" : undefined,
              td:
                typeof row.key === "number" ? (
                  <HStack
                    align={"baseline"}
                    gap={2}
                    justify={keyAlign === "end" ? "end" : "start"}
                  >
                    <P
                      fontFamily={"number"}
                      fontVariantNumeric={"tabular-nums"}
                    >
                      {formatNumber(row.key, {
                        locale: numberFormat,
                        maximumFractionDigits: 4,
                      })}
                    </P>

                    {isRangeMode && rangeSuffix && (
                      <P
                        fontSize={"xs"}
                        color={"fg.subtle"}
                        whiteSpace={"nowrap"}
                        fontVariantNumeric={"tabular-nums"}
                      >
                        {rangeSuffix}
                      </P>
                    )}
                  </HStack>
                ) : (
                  <P fontFamily={"mono"} fontWeight={"medium"}>
                    {String(row.key)}
                  </P>
                ),
            },
            ...columns.map((col) => {
              const cellVal = row.values[col.key] ?? 0;
              return {
                key: col.key,
                value: cellVal,
                align: "end" as const,
                dataType: "number" as const,
                td: (
                  <P
                    fontFamily={"number"}
                    fontVariantNumeric={"tabular-nums"}
                    fontWeight={"medium"}
                  >
                    {`${formatNumber(cellVal, {
                      locale: numberFormat,
                      maximumFractionDigits: 6,
                    })}${col.suffix ? ` ${col.suffix}` : ""}`}
                  </P>
                ),
              };
            }),
          ],
        };
      },
    );

    return { headers, items };
  }, [isRangeMode, numberFormat, table]);

  return (
    <VStack gap={3} w={"full"} minW={0}>
      <VStack gap={2} px={4} w={"full"}>
        <HStack
          justify={"space-between"}
          align={"start"}
          gap={3}
          w={"full"}
          flexWrap={"wrap"}
        >
          <VStack gap={0.5} minW={0} flex={1}>
            <P fontWeight={"semibold"}>{table.label}</P>

            {table.description && (
              <P fontSize={"sm"} color={"fg.subtle"}>
                {table.description}
              </P>
            )}
          </VStack>

          <HStack align={"center"} gap={2} flexWrap={"wrap"} flexShrink={0}>
            <Badge variant={"subtle"} colorPalette={"neutral"}>
              {isRangeMode
                ? t["formula_builder.match_mode_range"]()
                : t["formula_builder.match_mode_exact"]()}
            </Badge>

            {table.effectiveFrom && (
              <Badge variant={"subtle"} colorPalette={"neutral"}>
                {t["formula_builder.effective_date"]({
                  date: table.effectiveFrom,
                })}
              </Badge>
            )}
          </HStack>
        </HStack>

        <HStack align={"center"} gap={2} flexWrap={"wrap"}>
          <P fontSize={"xs"} color={"fg.subtle"}>
            {t["formula_builder.table_id_label"]()}
          </P>

          <HStack align={"center"} gap={1}>
            <P fontSize={"sm"} fontFamily={"mono"} fontWeight={"medium"}>
              {table.id}
            </P>

            <ClipboardButton
              value={table.id}
              size={"2xs"}
              aria-label={table.id}
              flexShrink={0}
            />
          </HStack>
        </HStack>
      </VStack>

      <DataViewTable.Root
        headers={dataList.headers}
        items={dataList.items}
        w={"full"}
      >
        <DataViewTable.Header />
        <DataViewTable.Body />
      </DataViewTable.Root>
    </VStack>
  );
};
