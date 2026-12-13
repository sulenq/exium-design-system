// src/design-system/components/floorplan/components/floorplan-object-palette.tsx

import { Button } from "@/design-system/components/button/button/button";
import { StateNoData } from "@/design-system/components/feedback/state-no-data/state.no-data";
import {
  LegendShapeMark,
  StructureLegendMark,
} from "@/design-system/components/floorplan/components/floorplan-legend";
import { useFloorplanContext } from "@/design-system/components/floorplan/contexts/floorplan.context";
import { STRUCTURE_SSOT_LIST } from "@/design-system/components/floorplan/registries/structure-ssot.registry";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { CubeFocusIcon, WallIcon } from "@phosphor-icons/react";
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
    selectObject,
    paletteTab: activeTab,
    setPaletteTab: setTab,
    wallBoxSize,
    setWallBoxSize: onWallBoxSizeChange,
  } = useFloorplanContext();
  const is2DView = true;

  // Stores
  const { theme } = useThemeStore();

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
    if (!q) return STRUCTURE_SSOT_LIST;
    return STRUCTURE_SSOT_LIST.filter(
      (entry) =>
        entry.getLabel().toLowerCase().includes(q) ||
        entry.key.toLowerCase().includes(q),
    );
  }, [structureQuery]);

  return (
    <VStack
      w={"full"}
      h={"full"}
      bg={"bg.body"}
      border={"1px solid"}
      borderColor={"border.subtle"}
      rounded={theme.radii.container}
      overflow={"hidden"}
    >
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
              leftIcon: CubeFocusIcon,
              label: t["floorplan.tab_objects"](),
            },
            {
              value: "structure",
              leftIcon: WallIcon,
              label: t["floorplan.tab_structure"](),
              disabled: !is2DView,
            },
          ]}
          w={"full"}
        />
      </HStack>

      {activeTab === "objects" && (
        <VStack flex={1} minH={0} overflow={"hidden"} w={"full"}>
          <Box p={2} w={"full"} flexShrink={0}>
            <SearchInput
              size={"sm"}
              w={"full"}
              placeholder={t["floorplan.search_object"]()}
              value={query}
              onValueChange={setQuery}
            />
          </Box>

          {isEmptyArray(filteredCatalog) && (
            <StateNoData title={t["floorplan.object_not_found"]()} flex={1} />
          )}

          {!isEmptyArray(filteredCatalog) && (
            <VScrollContainer gap={1} w={"full"} p={2}>
              {filteredCatalog.map((tpl) => {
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
                      setActivePlacementType(next);
                      if (next) {
                        selectObject(null);
                        setActiveTool("select");
                      }
                    }}
                  >
                    <LegendShapeMark
                      shape={tpl.shape}
                      color={tpl.color ?? "#475569"}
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
      )}

      {activeTab === "structure" && (
        <VStack flex={1} minH={0} overflow={"hidden"} w={"full"}>
          <Box p={2} w={"full"} flexShrink={0}>
            <SearchInput
              size={"sm"}
              w={"full"}
              placeholder={t["floorplan.search_structure"]()}
              value={structureQuery}
              onValueChange={setStructureQuery}
            />
          </Box>

          {isEmptyArray(filteredStructureTools) && (
            <StateNoData title={t["common.no_data"]()} flex={1} />
          )}

          {!isEmptyArray(filteredStructureTools) && (
            <VScrollContainer gap={2} w={"full"} p={2}>
              {filteredStructureTools.map((entry) => {
                const isActive =
                  activeTool === entry.key && !activePlacementType;

                return (
                  <Button
                    key={entry.key}
                    size={"sm"}
                    variant={isActive ? "subtle" : "ghost"}
                    justifyContent={"flex-start"}
                    px={2}
                    gap={1.5}
                    onClick={() => {
                      setIsHammerMode(false);
                      setActiveTool(entry.key);
                      setActivePlacementType(null);
                    }}
                  >
                    <StructureLegendMark legend={entry.legend} size={13} />
                    {entry.getLabel()}
                  </Button>
                );
              })}

              {activeTool === "wall-box" && onWallBoxSizeChange && (
                <VStack
                  gap={1.5}
                  p={2}
                  mt={1}
                  bg={"bg.subtle"}
                  rounded={theme.radii.component}
                  border={"1px solid"}
                  borderColor={"border.subtle"}
                >
                  <HStack justify={"space-between"} align={"center"} gap={2}>
                    <P fontSize={"xs"} color={"fg.muted"}>
                      {t["floorplan.dim_width"]()}
                    </P>
                    <NumberInput
                      size={"xs"}
                      w={"78px"}
                      min={1}
                      max={50}
                      step={0.5}
                      value={String(wallBoxSize.width)}
                      onValueChange={(d) => {
                        const val = Number(d.value);
                        if (Number.isFinite(val) && val >= 1) {
                          onWallBoxSizeChange({ ...wallBoxSize, width: val });
                        }
                      }}
                    />
                  </HStack>
                  <HStack justify={"space-between"} align={"center"} gap={2}>
                    <P fontSize={"xs"} color={"fg.muted"}>
                      {t["floorplan.dim_length"]()}
                    </P>
                    <NumberInput
                      size={"xs"}
                      w={"78px"}
                      min={1}
                      max={50}
                      step={0.5}
                      value={String(wallBoxSize.depth)}
                      onValueChange={(d) => {
                        const val = Number(d.value);
                        if (Number.isFinite(val) && val >= 1) {
                          onWallBoxSizeChange({ ...wallBoxSize, depth: val });
                        }
                      }}
                    />
                  </HStack>
                </VStack>
              )}
            </VScrollContainer>
          )}
        </VStack>
      )}
    </VStack>
  );
};
