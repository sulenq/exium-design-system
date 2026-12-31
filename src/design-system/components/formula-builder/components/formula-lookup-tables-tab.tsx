// src/design-system/components/formula-builder/components/formula-lookup-tables-tab.tsx

import { FormulaLookupTableEditor } from "@/design-system/components/formula-builder/components/formula-lookup-table";
import type { FormulaLookupTablesTabProps } from "@/design-system/components/formula-builder/types/formula-ui.type";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { useMemo, useState } from "react";

export const FormulaLookupTablesTab = (props: FormulaLookupTablesTabProps) => {
  // Props
  const { lookupTables, lookupTablesAction, isFullscreen } = props;

  // Stores
  const radii = useThemeRadii();

  // States
  const [tableQuery, setTableQuery] = useState("");

  // Derived Values
  const filteredLookupTables = useMemo(() => {
    const normalized = tableQuery.trim().toLowerCase();
    if (!normalized) return lookupTables;
    return lookupTables.filter(
      (table) =>
        table.id.toLowerCase().includes(normalized) ||
        table.label.toLowerCase().includes(normalized) ||
        (table.description?.toLowerCase().includes(normalized) ?? false) ||
        table.keyColumn.key.toLowerCase().includes(normalized) ||
        table.keyColumn.label.toLowerCase().includes(normalized) ||
        table.valueColumns.some(
          (col) =>
            col.key.toLowerCase().includes(normalized) ||
            col.label.toLowerCase().includes(normalized),
        ),
    );
  }, [lookupTables, tableQuery]);

  return (
    <VStack
      gap={2}
      w={"full"}
      flex={isFullscreen ? 1 : undefined}
      h={isFullscreen ? "full" : { base: "auto", lg: "560px" }}
      minH={isFullscreen ? 0 : "440px"}
      overflow={"hidden"}
    >
      <HStack
        justify={"space-between"}
        align={"center"}
        gap={2}
        w={"full"}
        flexShrink={0}
        flexWrap={"wrap"}
      >
        <SearchInput
          w={"full"}
          flex={1}
          maxW={{ base: "full", md: "360px" }}
          placeholder={t["formula_builder.search_tables"]()}
          value={tableQuery}
          onChange={(e) => setTableQuery(e.target.value)}
        />

        {lookupTablesAction && <Box flexShrink={0}>{lookupTablesAction}</Box>}
      </HStack>

      <VScrollContainer flex={1} minH={0} w={"full"} pt={2} pb={4}>
        {isEmptyArray(filteredLookupTables) && (
          <P color={"fg.subtle"} py={8} textAlign={"center"} fontSize={"sm"}>
            {t["formula_builder.empty_tables"]()}
          </P>
        )}

        {!isEmptyArray(filteredLookupTables) && (
          <VStack gap={4} w={"full"}>
            {filteredLookupTables.map((table) => (
              <Box
                key={table.id}
                w={"full"}
                pt={4}
                rounded={radii.container}
                border={"1px solid"}
                borderColor={"border.subtle"}
                bg={"bg.body"}
                overflow={"hidden"}
              >
                <FormulaLookupTableEditor table={table} readOnly={true} />
              </Box>
            ))}
          </VStack>
        )}
      </VScrollContainer>
    </VStack>
  );
};

