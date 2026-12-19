// src/design-system/components/floorplan/components/floorplan-object-palette.tsx

import { Button } from "@/design-system/components/button/button/button";
import { StateNoData } from "@/design-system/components/feedback/state-no-data/state.no-data";
import { Box } from "@/design-system/components/layout/box/box";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import {
  LegendShapeMark,
  StructureLegendMark,
} from "@/design-system/components/floorplan/components/floorplan.legend";
import { useFloorplanContext } from "@/design-system/components/floorplan/contexts/floorplan.context";
import { FLOORPLAN_OBJECT_GROUPS } from "@/design-system/components/floorplan/constants/floorplan.objects.constants";
import { FLOORPLAN_STRUCTURE_LIST } from "@/design-system/components/floorplan/constants/floorplan.structures.constants";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { P } from "@/design-system/components/typography/p/p";
import { resolveObjectLegendColor } from "@/design-system/components/floorplan/utils/floorplan.color.utils";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { useMemo, useState } from "react";

export const FloorplanPalette = () => {
  // Contexts
  const {
    catalog,
    activePlacementType,
    setActivePlacementType,
    activeTool,
    setActiveTool,
    setIsHammerMode,
    setIsEyedropperMode,
    clearEyedropperTemplates,
    setIsMoveBuildingMode,
    selectObject,
    paletteTab: activeTab,
    setPaletteTab: setTab,
    editableObjects,
    editableStructure,
    showLabels,
  } = useFloorplanContext();

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // States
  const [query, setQuery] = useState("");
  const [structureQuery, setStructureQuery] = useState("");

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

  const filteredStructureTools = useMemo(() => {
    const q = structureQuery.trim().toLowerCase();
    if (!q) return FLOORPLAN_STRUCTURE_LIST;
    return FLOORPLAN_STRUCTURE_LIST.filter(
      (entry) =>
        entry.getLabel().toLowerCase().includes(q) ||
        entry.key.toLowerCase().includes(q),
    );
  }, [structureQuery]);

  return (
    <VStack
      w={"full"}
      h={"full"}
      border={"1px solid"}
      borderColor={"border.subtle"}
      rounded={radii.container}
      overflow={"hidden"}
    >
      {editableObjects && editableStructure && (
        <HStack
          justify={"space-between"}
          align={"center"}
          w={"full"}
          p={2}
          flexShrink={0}
        >
          <SegmentGroupInput
            flexItem
            size={"sm"}
            value={activeTab}
            onValueChange={(e) => {
              if (e.value) {
                const next = e.value as "objects" | "structure";
                setIsHammerMode(false);
                setIsMoveBuildingMode(false);
                setTab(next);
                if (next === "structure") {
                  setActivePlacementType(null);
                  selectObject(null);
                } else {
                  setActiveTool("select");
                }
              }
            }}
            options={[
              {
                value: "objects",
                label: t["floorplan.tab_objects"](),
              },
              {
                value: "structure",
                label: t["floorplan.tab_structure"](),
              },
            ]}
            w={"full"}
          />
        </HStack>
      )}

      {activeTab === "objects" && (
        <VStack flex={1} minH={0} overflow={"hidden"} w={"full"}>
          <VScrollContainer gap={4} w={"full"} p={2}>
            <SearchInput
              size={"sm"}
              w={"full"}
              placeholder={t["floorplan.search_object"]()}
              value={query}
              onValueChange={setQuery}
            />

            <VStack gap={4}>
              {isEmptyArray(filteredCatalog) && (
                <StateNoData
                  title={t["floorplan.object_not_found"]()}
                  flex={1}
                />
              )}

              {!isEmptyArray(filteredCatalog) &&
                Object.entries(
                  filteredCatalog.reduce<
                    Record<string, typeof filteredCatalog>
                  >((acc, tpl) => {
                    const cat = tpl.category ?? "Lainnya";
                    if (!acc[cat]) acc[cat] = [];
                    acc[cat].push(tpl);
                    return acc;
                  }, {}),
                ).map(([category, items]) => (
                  <VStack key={category} gap={1} w={"full"}>
                    <P
                      fontSize={"2xs"}
                      fontWeight={"semibold"}
                      color={"fg.subtle"}
                      textTransform={"uppercase"}
                      px={2}
                      pt={1}
                    >
                      {FLOORPLAN_OBJECT_GROUPS[category]?.label ?? category}
                    </P>

                    {items.map((tpl) => {
                      const isActive = activePlacementType === tpl.type;
                      return (
                        <Button
                          key={tpl.type}
                          size={"sm"}
                          variant={isActive ? "subtle" : "ghost"}
                          justifyContent={"flex-start"}
                          px={2}
                          gap={1.5}
                          onClick={() => {
                            const next = isActive ? null : tpl.type;
                            setIsHammerMode(false);
                            setIsEyedropperMode(false);
                            clearEyedropperTemplates();
                            setIsMoveBuildingMode(false);
                            setActivePlacementType(next);
                            if (next) {
                              selectObject(null);
                              setActiveTool("select");
                            }
                          }}
                        >
                          <LegendShapeMark
                            shape={tpl.shape}
                            color={
                              colorPalette !== undefined
                                ? resolveObjectLegendColor(tpl.type, tpl.color)
                                : (tpl.color ?? "#475569")
                            }
                            size={11}
                          />

                          <P fontSize={"xs"} lineClamp={1} noTooltip={true}>
                            {tpl.label}
                          </P>
                        </Button>
                      );
                    })}
                  </VStack>
                ))}
            </VStack>
          </VScrollContainer>
        </VStack>
      )}

      {activeTab === "structure" && (
        <VStack flex={1} minH={0} overflow={"hidden"} w={"full"}>
          <VScrollContainer gap={4} w={"full"} p={2}>
            <SearchInput
              size={"sm"}
              w={"full"}
              placeholder={t["floorplan.search_structure"]()}
              value={structureQuery}
              onValueChange={setStructureQuery}
            />

            {isEmptyArray(filteredStructureTools) && (
              <StateNoData title={t["common.no_data"]()} flex={1} />
            )}

            <VStack gap={4}>
              {!isEmptyArray(filteredStructureTools) &&
                filteredStructureTools.map((entry) => {
                  const isActive =
                    activeTool === entry.key && !activePlacementType;
                  const isDisabled = entry.key === "label" && !showLabels;
                  const btn = (
                    <Button
                      key={entry.key}
                      size={"sm"}
                      variant={isActive ? "subtle" : "ghost"}
                      justifyContent={"flex-start"}
                      px={2}
                      gap={1.5}
                      w={"full"}
                      disabled={isDisabled}
                      onClick={() => {
                        if (isDisabled) return;
                        setIsHammerMode(false);
                        setIsEyedropperMode(false);
                        clearEyedropperTemplates();
                        setIsMoveBuildingMode(false);
                        setActiveTool(entry.key);
                        setActivePlacementType(null);
                      }}
                    >
                      <StructureLegendMark legend={entry.legend} size={13} />
                      {entry.getLabel()}
                    </Button>
                  );

                  if (isDisabled) {
                    return (
                      <Tooltip
                        key={entry.key}
                        content={t["floorplan.label_hidden_hint"]()}
                      >
                        <Box w={"full"}>{btn}</Box>
                      </Tooltip>
                    );
                  }

                  return btn;
                })}
            </VStack>
          </VScrollContainer>
        </VStack>
      )}
    </VStack>
  );
};
