// src/design-system/components/formula-builder/components/formula-palette.tsx

"use client";

import { Button } from "@/design-system/components/button/button/button";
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
import {
  FORMULA_FUNCTIONS,
  FORMULA_OPERATORS,
} from "@/design-system/components/formula-builder/constants/formula.functions";
import type { FormulaVariable } from "@/design-system/components/formula-builder/types/formula.type";
import type {
  FormulaPaletteProps,
  FormulaPaletteTab,
} from "@/design-system/components/formula-builder/types/formula-ui.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import { useMemo, useState } from "react";

const TABS: Array<{ id: FormulaPaletteTab; label: string }> = [
  { id: "variables", label: "Variables" },
  { id: "functions", label: "Functions" },
  { id: "operators", label: "Operators" },
];

export const FormulaPalette = (props: FormulaPaletteProps) => {
  // Props
  const { variables, onInsert } = props;

  // Stores
  const radii = useThemeRadii();

  // States
  const [activeTab, setActiveTab] = useState<FormulaPaletteTab>("variables");
  const [query, setQuery] = useState("");

  // Derived Values
  const normalizedQuery = query.trim().toLowerCase();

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
      <HStack gap={1} p={1} rounded={radii.component} bg={"bg.muted"}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Button
              key={tab.id}
              flex={1}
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
                    onClick={() => onInsert(variable.key)}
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
              onClick={() => onInsert(`${fn.name}()`, -1)}
            >
              <VStack gap={1}>
                <HStack justify={"space-between"} align={"center"} gap={2}>
                  <P
                    fontSize={"xs"}
                    fontFamily={"mono"}
                    fontWeight={"semibold"}
                  >
                    {fn.signature}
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

      {activeTab === "operators" && (
        <Grid templateColumns={"repeat(4, minmax(0, 1fr))"} gap={2}>
          {FORMULA_OPERATORS.map((op) => (
            <Button
              key={op.symbol}
              variant={"outline"}
              colorPalette={"neutral"}
              fontFamily={"mono"}
              onClick={() => onInsert(` ${op.symbol} `)}
              title={op.label}
            >
              {op.symbol}
            </Button>
          ))}
        </Grid>
      )}
    </VStack>
  );
};

