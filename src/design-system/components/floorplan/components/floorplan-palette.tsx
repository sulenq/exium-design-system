// src/design-system/components/floorplan/components/floorplan-object-palette.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { LegendShapeMark } from "@/design-system/components/floorplan/components/floorplan-legend";
import type {
  Floorplan2DTool,
  FloorplanPaletteProps,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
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
import {
  AppWindowIcon,
  ArrowUUpLeftIcon,
  CubeIcon,
  CursorIcon,
  DoorOpenIcon,
  SquareIcon,
  MapTrifoldIcon,
  StairsIcon,
  WallIcon,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";

export const FloorplanPalette = (props: FloorplanPaletteProps) => {
  // Props
  const {
    catalog,
    activePlacementType,
    onSelectPlacementType,
    activeTool,
    onSelectTool,
    canUndoStructure = false,
    onUndoStructure,
    is2DView = true,
    activeTab: controlledTab,
    onTabChange,
    wallBoxSize = { width: 4, depth: 4 },
    onWallBoxSizeChange,
  } = props;

  // Stores
  const { theme } = useThemeStore();

  // States
  const [query, setQuery] = useState("");
  const [internalTab, setInternalTab] = useState<"objects" | "structure">(
    "objects",
  );
  const tab = controlledTab ?? internalTab;
  const setTab = (next: "objects" | "structure") => {
    setInternalTab(next);
    onTabChange?.(next);
  };

  // Derived Values
  const activeTab = !is2DView && tab === "structure" ? "objects" : tab;

  const structureTools: Array<{
    tool: Floorplan2DTool;
    label: string;
    icon: typeof CursorIcon;
  }> = [
    { tool: "wall", label: t["floorplan.tool_wall"](), icon: WallIcon },
    {
      tool: "wall-box",
      label: t["floorplan.tool_wall_box"](),
      icon: SquareIcon,
    },
    { tool: "fence", label: "Pagar", icon: WallIcon },
    { tool: "door", label: t["floorplan.tool_door"](), icon: DoorOpenIcon },
    {
      tool: "window",
      label: t["floorplan.tool_window"](),
      icon: AppWindowIcon,
    },
    { tool: "stair", label: "Tangga 1 Arah", icon: StairsIcon },
    { tool: "stair-l", label: "Tangga Letter L", icon: StairsIcon },
    { tool: "stair-u", label: "Tangga Letter U", icon: StairsIcon },
  ];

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
      overflowY={"auto"}
    >
      <HStack justify={"space-between"} align={"center"} w={"full"} p={2}>
        <SegmentGroupInput
          size={"sm"}
          value={activeTab}
          onValueChange={(e) => {
            if (e.value) setTab(e.value as "objects" | "structure");
          }}
          options={[
            {
              value: "objects",
              leftIcon: CubeIcon,
            },
            {
              value: "structure",
              leftIcon: MapTrifoldIcon,
              disabled: !is2DView,
            },
          ]}
        />

        <HStack gap={1} align={"center"}>
          {onUndoStructure && (
            <IconButton
              size={"xs"}
              disabled={!canUndoStructure}
              aria-label={t["floorplan.undo_structure"]()}
              tooltip={t["floorplan.undo_structure"]()}
              onClick={onUndoStructure}
            >
              <AppIcon icon={ArrowUUpLeftIcon} />
            </IconButton>
          )}

          <IconButton
            size={"xs"}
            aria-label={t["floorplan.tool_select"]()}
            tooltip={t["floorplan.tool_select"]()}
            onClick={() => {
              onSelectTool?.("select");
              onSelectPlacementType(null);
            }}
          >
            <AppIcon
              icon={CursorIcon}
              weight={
                activeTool === "select" && !activePlacementType
                  ? "fill"
                  : "regular"
              }
            />
          </IconButton>
        </HStack>
      </HStack>

      {activeTab === "objects" && (
        <VStack overflowY={"auto"} w={"full"}>
          <Box p={2}>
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
          </Box>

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
                    onClick={() =>
                      onSelectPlacementType(isActive ? null : tpl.type)
                    }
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
        <VScrollContainer gap={2} w={"full"} p={2}>
          {structureTools.map(({ tool, label, icon }) => {
            const isActive = activeTool === tool && !activePlacementType;

            return (
              <Button
                key={tool}
                size={"sm"}
                variant={isActive ? "subtle" : "ghost"}
                justifyContent={"flex-start"}
                px={2}
                gap={1.5}
                onClick={() => onSelectTool?.(tool)}
              >
                <AppIcon icon={icon} />
                {label}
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
  );
};
