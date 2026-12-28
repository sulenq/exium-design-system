// src/design-system/components/formula-builder/components/formula-palette.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
import {
  FORMULA_FUNCTIONS,
  FORMULA_OPERATORS,
} from "@/design-system/components/formula-builder/constants/formula.functions";
import type { FormulaVariable } from "@/design-system/components/formula-builder/types/formula.type";
import type {
  FormulaPaletteProps,
  FormulaPaletteTab,
} from "@/design-system/components/formula-builder/types/formula-ui.type";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import { getLocalizedFunctionDescription } from "@/design-system/components/formula-builder/utils/formula.i18n";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { useMemo, useState } from "react";

const VARIABLE_TYPE_COLOR_MAP = {
  number: "blue",
  string: "green",
  boolean: "purple",
} as const;

export const FormulaPalette = (props: FormulaPaletteProps) => {
  // Props
  const { variables, lookupTables = [], onInsert } = props;

  // Stores
  const radii = useThemeRadii();

  // States
  const [activeTab, setActiveTab] = useState<FormulaPaletteTab>("variables");
  const [query, setQuery] = useState("");

  // Derived Values
  const normalizedQuery = query.trim().toLowerCase();
  const firstTableId = lookupTables[0]?.id;

  const groupedVariables = useMemo(() => {
    const groups = new Map<string, FormulaVariable[]>();
    for (const variable of variables) {
      if (
        normalizedQuery &&
        !variable.key.toLowerCase().includes(normalizedQuery) &&
        !variable.label.toLowerCase().includes(normalizedQuery)
      ) {
        continue;
      }
      const groupName = variable.group ?? t["formula_builder.group_general"]();
      const list = groups.get(groupName) ?? [];
      list.push(variable);
      groups.set(groupName, list);
    }
    return Array.from(groups.entries());
  }, [variables, normalizedQuery]);

  const filteredFunctions = useMemo(
    () =>
      FORMULA_FUNCTIONS.filter(
        (fn) =>
          !normalizedQuery ||
          fn.name.toLowerCase().includes(normalizedQuery) ||
          fn.description.toLowerCase().includes(normalizedQuery),
      ),
    [normalizedQuery],
  );

  return (
    <VStack
      w={"full"}
      h={"full"}
      rounded={radii.container}
      border={"1px solid"}
      borderColor={"border.subtle"}
      bg={"bg.body"}
      overflow={"hidden"}
    >
      {/* Full-width tab switcher */}
      <Box p={2} flexShrink={0} w={"full"}>
        <SegmentGroupInput
          w={"full"}
          flexItem
          size={"sm"}
          value={activeTab}
          onValueChange={(e) => {
            if (e.value) {
              setActiveTab(e.value as FormulaPaletteTab);
              setQuery("");
            }
          }}
          options={[
            { value: "variables", label: t["formula_builder.palette_vars"]() },
            { value: "operators", label: t["formula_builder.palette_ops"]() },
            { value: "functions", label: t["formula_builder.palette_funcs"]() },
          ]}
        />
      </Box>

      {/* Quick value/structure inserts */}
      <Grid templateColumns={"repeat(2, minmax(0, 1fr))"} gap={1} px={2} pb={2}>
        <Button
          size={"sm"}
          variant={"subtle"}
          colorPalette={"neutral"}
          fontFamily={"mono"}
          onClick={() => onInsert("()", -1)}
        >
          {"( )"}
        </Button>

        <Button
          size={"sm"}
          variant={"subtle"}
          colorPalette={"blue"}
          fontFamily={"mono"}
          onClick={() => onInsert("0")}
        >
          {"123"}
        </Button>

        <Button
          size={"sm"}
          variant={"subtle"}
          colorPalette={"green"}
          onClick={() =>
            onInsert(
              firstTableId ? `"${firstTableId}"` : '""',
              firstTableId ? 0 : -1,
            )
          }
        >
          {firstTableId
            ? t["formula_builder.palette_table"]()
            : t["formula_builder.palette_text"]()}
        </Button>

        <Button
          size={"sm"}
          variant={"subtle"}
          colorPalette={"purple"}
          onClick={() => onInsert("true")}
        >
          {t["formula_builder.palette_bool"]()}
        </Button>
      </Grid>

      <Separator borderColor={"border.subtle"} />

      {activeTab !== "operators" && (
        <Box p={2} flexShrink={0}>
          <SearchInput
            w={"full"}
            size={"sm"}
            placeholder={
              activeTab === "variables"
                ? t["formula_builder.search_vars"]()
                : t["formula_builder.search_funcs"]()
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </Box>
      )}

      {/* Flat borderless scrollable list */}
      <VScrollContainer flex={1} minH={0} p={2}>
        {activeTab === "variables" && (
          <VStack gap={3}>
            {isEmptyArray(groupedVariables) && (
              <P
                color={"fg.subtle"}
                py={6}
                textAlign={"center"}
                fontSize={"sm"}
              >
                {t["formula_builder.empty_vars"]()}
              </P>
            )}

            {groupedVariables.map(([groupName, groupItems]) => (
              <VStack key={groupName} gap={1}>
                <P
                  fontSize={"xs"}
                  fontWeight={"semibold"}
                  color={"fg.subtle"}
                  px={2}
                  pt={1}
                >
                  {groupName}
                </P>

                {groupItems.map((variable) => (
                  <HStack
                    key={variable.key}
                    as={"button"}
                    justify={"space-between"}
                    align={"center"}
                    gap={2}
                    px={2}
                    py={2}
                    w={"full"}
                    textAlign={"left"}
                    rounded={radii.component}
                    cursor={"pointer"}
                    transition={"background 120ms ease"}
                    _hover={{ bg: "bg.muted" }}
                    onClick={() => onInsert(variable.key)}
                  >
                    <VStack minW={0} flex={1} align={"start"}>
                      <P
                        fontWeight={"medium"}
                        lineClamp={1}
                        w={"fit"}
                        maxW={"full"}
                      >
                        {variable.label}
                      </P>

                      <P
                        fontSize={"sm"}
                        fontFamily={"mono"}
                        color={"fg.subtle"}
                        lineClamp={1}
                        w={"fit"}
                        maxW={"full"}
                      >
                        {variable.key}
                      </P>
                    </VStack>

                    <Badge
                      variant={"subtle"}
                      colorPalette={VARIABLE_TYPE_COLOR_MAP[variable.type]}
                      flexShrink={0}
                    >
                      {variable.type}
                    </Badge>
                  </HStack>
                ))}
              </VStack>
            ))}
          </VStack>
        )}

        {activeTab === "operators" && (
          <Grid templateColumns={"repeat(3, minmax(0, 1fr))"} gap={1}>
            {FORMULA_OPERATORS.filter(
              (op) => op.symbol !== "(" && op.symbol !== ")",
            ).map((op) => (
              <Button
                key={op.symbol}
                size={"sm"}
                variant={"subtle"}
                colorPalette={"pink"}
                fontFamily={"mono"}
                onClick={() => onInsert(` ${op.symbol} `)}
                title={op.label}
              >
                {op.symbol}
              </Button>
            ))}
          </Grid>
        )}

        {activeTab === "functions" && (
          <VStack gap={1}>
            {isEmptyArray(filteredFunctions) && (
              <P
                color={"fg.subtle"}
                py={6}
                textAlign={"center"}
                fontSize={"sm"}
              >
                {t["formula_builder.empty_funcs"]()}
              </P>
            )}

            {filteredFunctions.map((fn) => (
              <Box
                key={fn.name}
                as={"button"}
                textAlign={"left"}
                w={"full"}
                px={2}
                py={2}
                rounded={radii.component}
                cursor={"pointer"}
                transition={"background 120ms ease"}
                _hover={{ bg: "bg.muted" }}
                onClick={() => onInsert(`${fn.name}()`, -1)}
              >
                <VStack gap={0.5}>
                  <HStack justify={"space-between"} align={"center"} gap={2}>
                    <P fontFamily={"mono"} fontWeight={"semibold"}>
                      {fn.name}
                    </P>

                    <Badge
                      variant={"subtle"}
                      colorPalette={"orange"}
                      flexShrink={0}
                    >
                      {fn.category}
                    </Badge>
                  </HStack>

                  <P fontSize={"sm"} color={"fg.subtle"} lineClamp={2}>
                    {getLocalizedFunctionDescription(fn.name, fn.description)}
                  </P>
                </VStack>
              </Box>
            ))}
          </VStack>
        )}
      </VScrollContainer>
    </VStack>
  );
};
