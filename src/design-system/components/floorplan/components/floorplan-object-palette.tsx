// src/design-system/components/floorplan/components/floorplan-object-palette.tsx

import { Button } from "@/design-system/components/button/button/button";
import { LegendShapeMark } from "@/design-system/components/floorplan/components/floorplan-legend";
import type { FloorplanObjectPaletteProps } from "@/design-system/components/floorplan/types/floorplan.type";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { useMemo, useState } from "react";
import { VScrollContainer } from "../../layout/scroll-container/scroll-container";

export const FloorplanObjectPalette = (props: FloorplanObjectPaletteProps) => {
  // Props
  const { catalog, activePlacementType, onSelectPlacementType } = props;

  // Stores
  const { theme } = useThemeStore();

  // States
  const [query, setQuery] = useState("");

  // Derived Values
  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.category ?? "").toLowerCase().includes(q),
    );
  }, [catalog, query]);

  return (
    <VStack
      w={"full"}
      bg={"bg.body"}
      border={"1px solid"}
      borderColor={"border.subtle"}
      rounded={theme.radii.container}
      p={3}
      gap={3}
    >
      <HStack justify={"space-between"} align={"center"}>
        <P fontSize={"xs"} fontWeight={"semibold"}>
          {t["floorplan.object_list"]()}
        </P>

        {activePlacementType && (
          <Button
            size={"xs"}
            variant={"ghost"}
            onClick={() => onSelectPlacementType(null)}
          >
            {t["floorplan.cancel"]()}
          </Button>
        )}
      </HStack>

      <SearchInput
        size={"sm"}
        w={"full"}
        placeholder={t["floorplan.search_object"]()}
        value={query}
        onValueChange={setQuery}
      />

      {isEmptyArray(filteredCatalog) && (
        <P fontSize={"xs"} color={"fg.subtle"} py={2}>
          {t["floorplan.object_not_found"]()}
        </P>
      )}

      {!isEmptyArray(filteredCatalog) && (
        <VScrollContainer  gap={1} w={"full"}>
          {filteredCatalog.map((tpl) => {
            const isActive = activePlacementType === tpl.type;
            return (
              <Button
                key={tpl.type}
                size={"sm"}
                variant={isActive ? "solid" : "ghost"}
                primary={isActive}
                justifyContent={"flex-start"}
                px={2}
                gap={1.5}
                onClick={() =>
                  onSelectPlacementType(isActive ? null : tpl.type)
                }
              >
                <LegendShapeMark
                  shape={tpl.shape}
                  color={isActive ? "#FFFFFF" : (tpl.color ?? "#475569")}
                  size={11}
                />
                <P fontSize={"xs"} lineClamp={1} noTooltip={true}>
                  {tpl.label}
                </P>
              </Button>
            );
          })}
        </VScrollContainer>
      )}
    </VStack>
  );
};
