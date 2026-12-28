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
import {
  createFunctionBlock,
  createGroupBlock,
  nextBlockId,
} from "@/design-system/components/formula-builder/utils/formula.blocks";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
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
import { isEmptyArray } from "@/shared/utils/data/array";
import { useMemo, useState } from "react";

export const FormulaPalette = (props: FormulaPaletteProps) => {
  // Props
  const { variables, lookupTables = [], onInsertBlock, onInsert } = props;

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
      const groupName = variable.group ?? "General";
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

  // Handlers
  const handleInsertGroup = () => {
    if (onInsertBlock) {
      onInsertBlock(createGroupBlock());
      return;
    }
    onInsert("()", -1);
  };

  const handleInsertNumber = () => {
    if (onInsertBlock) {
      onInsertBlock({ id: nextBlockId(), kind: "number", value: "0" });
      return;
    }
    onInsert("0");
  };

  const handleInsertText = () => {
    if (onInsertBlock) {
      onInsertBlock({
        id: nextBlockId(),
        kind: "string",
        value: firstTableId ?? "",
        isTable: Boolean(firstTableId),
      });
      return;
    }
    onInsert(firstTableId ? `"${firstTableId}"` : '""', firstTableId ? 0 : -1);
  };

  const handleInsertBoolean = () => {
    if (onInsertBlock) {
      onInsertBlock({ id: nextBlockId(), kind: "boolean", value: true });
      return;
    }
    onInsert("true");
  };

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
      {/* Top tab switcher (matching FloorplanPalette) */}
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
            { value: "variables", label: "Vars" },
            { value: "operators", label: "Ops" },
            { value: "functions", label: "Funcs" },
          ]}
        />
      </Box>

      {/* Quick value/structure blocks */}
      <VStack gap={1} px={2} pb={2} flexShrink={0}>
        <Grid templateColumns={"repeat(2, minmax(0, 1fr))"} gap={1}>
          <Button
            size={"sm"}
            variant={"subtle"}
            colorPalette={"purple"}
            fontFamily={"mono"}
            onClick={handleInsertGroup}
          >
            {"( )"}
          </Button>
          <Button
            size={"sm"}
            variant={"subtle"}
            colorPalette={"neutral"}
            fontFamily={"mono"}
            onClick={handleInsertNumber}
          >
            {"123"}
          </Button>
          <Button
            size={"sm"}
            variant={"subtle"}
            colorPalette={"green"}
            onClick={handleInsertText}
          >
            {firstTableId ? "Table" : "Text"}
          </Button>
          <Button
            size={"sm"}
            variant={"subtle"}
            colorPalette={"neutral"}
            onClick={handleInsertBoolean}
          >
            {"Bool"}
          </Button>
        </Grid>
      </VStack>

      <Separator borderColor={"border.subtle"} />

      {activeTab !== "operators" && (
        <Box p={2} flexShrink={0}>
          <SearchInput
            w={"full"}
            size={"sm"}
            placeholder={`Search ${activeTab}...`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </Box>
      )}

      {/* Flat borderless scrollable list */}
      <VScrollContainer flex={1} minH={"240px"} maxH={"420px"} p={2}>
        {activeTab === "variables" && (
          <VStack gap={3}>
            {isEmptyArray(groupedVariables) && (
              <P color={"fg.subtle"} py={6} textAlign={"center"} fontSize={"sm"}>
                {"No matching variables."}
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
                    onClick={() => {
                      if (onInsertBlock) {
                        onInsertBlock({
                          id: nextBlockId(),
                          kind: "variable",
                          name: variable.key,
                        });
                        return;
                      }
                      onInsert(variable.key);
                    }}
                  >
                    <VStack minW={0} flex={1}>
                      <P fontWeight={"medium"} lineClamp={1}>
                        {variable.label}
                      </P>
                      <P
                        fontSize={"sm"}
                        fontFamily={"mono"}
                        color={"fg.subtle"}
                        lineClamp={1}
                      >
                        {variable.key}
                      </P>
                    </VStack>
                    <Badge
                      variant={"subtle"}
                      colorPalette={"neutral"}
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
                onClick={() => {
                  if (onInsertBlock) {
                    onInsertBlock({
                      id: nextBlockId(),
                      kind: "operator",
                      value: op.symbol,
                    });
                    return;
                  }
                  onInsert(` ${op.symbol} `);
                }}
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
              <P color={"fg.subtle"} py={6} textAlign={"center"} fontSize={"sm"}>
                {"No matching functions."}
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
                onClick={() => {
                  if (onInsertBlock) {
                    onInsertBlock(createFunctionBlock(fn.name, firstTableId));
                    return;
                  }
                  onInsert(`${fn.name}()`, -1);
                }}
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
                    {fn.description}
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
