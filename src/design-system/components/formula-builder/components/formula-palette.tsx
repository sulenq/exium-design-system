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
import { Input } from "@/design-system/components/input/input/input";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import { isEmptyArray } from "@/shared/utils/data/array";
import { useMemo, useState } from "react";

const TABS: Array<{ id: FormulaPaletteTab; label: string }> = [
  { id: "variables", label: "Vars" },
  { id: "operators", label: "Ops" },
  { id: "functions", label: "Funcs" },
];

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
      rounded={radii.component}
      borderWidth={"1px"}
      borderColor={"border.muted"}
      bg={"bg.subtle"}
      p={3}
      gap={3}
    >
      {/* Quick structure & value blocks */}
      <VStack gap={2}>
        <P fontSize={"xs"} fontWeight={"semibold"} color={"fg.muted"} px={1}>
          {"Quick Blocks"}
        </P>
        <Grid templateColumns={"repeat(2, minmax(0, 1fr))"} gap={2}>
          <Button
            size={"xs"}
            variant={"outline"}
            colorPalette={"purple"}
            fontFamily={"mono"}
            onClick={handleInsertGroup}
          >
            {"( ) Group"}
          </Button>
          <Button
            size={"xs"}
            variant={"outline"}
            colorPalette={"neutral"}
            fontFamily={"mono"}
            onClick={handleInsertNumber}
          >
            {"123 Number"}
          </Button>
          <Button
            size={"xs"}
            variant={"outline"}
            colorPalette={"green"}
            fontFamily={"mono"}
            onClick={handleInsertText}
          >
            {firstTableId ? "Table" : "Text"}
          </Button>
          <Button
            size={"xs"}
            variant={"outline"}
            colorPalette={"neutral"}
            fontFamily={"mono"}
            onClick={handleInsertBoolean}
          >
            {"true/false"}
          </Button>
        </Grid>
      </VStack>

      <HStack gap={1} p={1} rounded={radii.component} bg={"bg.muted"}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Button
              key={tab.id}
              flex={1}
              size={"xs"}
              variant={isActive ? "solid" : "ghost"}
              colorPalette={isActive ? undefined : "neutral"}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </Button>
          );
        })}
      </HStack>

      {activeTab !== "operators" && (
        <Input
          w={"full"}
          floatingLabel={false}
          placeholder={`Search ${activeTab}...`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}

      {activeTab === "variables" && (
        <VStack gap={3} maxH={"320px"} overflowY={"auto"}>
          {isEmptyArray(groupedVariables) && (
            <P fontSize={"sm"} color={"fg.subtle"} py={4} textAlign={"center"}>
              {"No matching variables."}
            </P>
          )}
          {groupedVariables.map(([groupName, groupItems]) => (
            <VStack key={groupName} gap={2}>
              <P
                fontSize={"xs"}
                fontWeight={"semibold"}
                color={"fg.muted"}
                px={1}
              >
                {groupName}
              </P>
              <VStack gap={1}>
                {groupItems.map((variable) => (
                  <HStack
                    key={variable.key}
                    as={"button"}
                    justify={"space-between"}
                    align={"center"}
                    gap={2}
                    px={3}
                    py={2}
                    w={"full"}
                    textAlign={"left"}
                    rounded={radii.component}
                    bg={"bg.body"}
                    borderWidth={"1px"}
                    borderColor={"border.muted"}
                    cursor={"pointer"}
                    _hover={{ borderColor: "border.emphasized", bg: "bg.muted" }}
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
                      <P
                        fontSize={"xs"}
                        fontFamily={"mono"}
                        fontWeight={"semibold"}
                        lineClamp={1}
                      >
                        {variable.key}
                      </P>
                      <P fontSize={"xs"} color={"fg.subtle"} lineClamp={1}>
                        {variable.label}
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
            </VStack>
          ))}
        </VStack>
      )}

      {activeTab === "operators" && (
        <Grid templateColumns={"repeat(4, minmax(0, 1fr))"} gap={2}>
          {FORMULA_OPERATORS.filter(
            (op) => op.symbol !== "(" && op.symbol !== ")",
          ).map((op) => (
            <Button
              key={op.symbol}
              size={"xs"}
              variant={"outline"}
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
        <VStack gap={2} maxH={"320px"} overflowY={"auto"}>
          {isEmptyArray(filteredFunctions) && (
            <P fontSize={"sm"} color={"fg.subtle"} py={4} textAlign={"center"}>
              {"No matching functions."}
            </P>
          )}
          {filteredFunctions.map((fn) => (
            <Box
              key={fn.name}
              as={"button"}
              textAlign={"left"}
              w={"full"}
              p={3}
              rounded={radii.component}
              bg={"bg.body"}
              borderWidth={"1px"}
              borderColor={"border.muted"}
              cursor={"pointer"}
              _hover={{ borderColor: "border.emphasized", bg: "bg.muted" }}
              onClick={() => {
                if (onInsertBlock) {
                  onInsertBlock(createFunctionBlock(fn.name, firstTableId));
                  return;
                }
                onInsert(`${fn.name}()`, -1);
              }}
            >
              <VStack gap={1}>
                <HStack justify={"space-between"} align={"center"} gap={2}>
                  <P
                    fontSize={"xs"}
                    fontFamily={"mono"}
                    fontWeight={"semibold"}
                  >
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
                <P fontSize={"xs"} color={"fg.subtle"} lineClamp={2}>
                  {fn.description}
                </P>
              </VStack>
            </Box>
          ))}
        </VStack>
      )}
    </VStack>
  );
};
