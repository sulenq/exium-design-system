// src/design-system/components/floorplan/components/floorplan-object-palette.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { SegmentGroup } from "@/design-system/components/input/segment-group/segment-group";
import { LegendShapeMark } from "@/design-system/components/floorplan/components/floorplan-legend";
import type {
  Floorplan2DTool,
  FloorplanPaletteProps,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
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
  MapTrifoldIcon,
  StairsIcon,
  WallIcon,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { Box } from "@/design-system/components/layout/box/box";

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
  } = props;

  // Stores
  const { theme } = useThemeStore();

  // States
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"objects" | "structure">("objects");

  // Derived Values
  const activeTab = !is2DView && tab === "structure" ? "objects" : tab;

  const structureTools: Array<{
    tool: Floorplan2DTool;
    label: string;
    icon: typeof CursorIcon;
  }> = [
    { tool: "wall", label: t["floorplan.tool_wall"](), icon: WallIcon },
    { tool: "door", label: t["floorplan.tool_door"](), icon: DoorOpenIcon },
    {
      tool: "window",
      label: t["floorplan.tool_window"](),
      icon: AppWindowIcon,
    },
    { tool: "stair", label: t["floorplan.tool_stair"](), icon: StairsIcon },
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
        <SegmentGroup.Root
          size={"sm"}
          value={activeTab}
          onValueChange={(e) => {
            if (e.value) setTab(e.value as "objects" | "structure");
          }}
        >
          <SegmentGroup.Indicator />

          <SegmentGroup.Item
            value={"objects"}
            aria-label={t["floorplan.object_list"]()}
          >
            <Tooltip content={t["floorplan.object_list"]()}>
              <SegmentGroup.ItemText>
                <AppIcon icon={CubeIcon} />
              </SegmentGroup.ItemText>
            </Tooltip>
            <SegmentGroup.ItemHiddenInput />
          </SegmentGroup.Item>

          <SegmentGroup.Item
            value={"structure"}
            disabled={!is2DView}
            aria-label={"Elemen Denah"}
          >
            <Tooltip
              content={
                is2DView
                  ? "Elemen Denah"
                  : "Tab struktur hanya aktif di 2D View"
              }
            >
              <SegmentGroup.ItemText>
                <AppIcon icon={MapTrifoldIcon} />
              </SegmentGroup.ItemText>
            </Tooltip>
            <SegmentGroup.ItemHiddenInput />
          </SegmentGroup.Item>
        </SegmentGroup.Root>

        <HStack gap={1} align={"center"}>
          {activeTab === "structure" && onUndoStructure && (
            <IconButton
              size={"xs"}
              variant={"ghost"}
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
            variant={
              activeTool === "select" && !activePlacementType
                ? "solid"
                : "ghost"
            }
            primary={activeTool === "select" && !activePlacementType}
            aria-label={t["floorplan.tool_select"]()}
            tooltip={t["floorplan.tool_select"]()}
            onClick={() => {
              onSelectTool?.("select");
              onSelectPlacementType(null);
            }}
          >
            <AppIcon icon={CursorIcon} />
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
        <VScrollContainer gap={2} w={"full"} pt={1}>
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
        </VScrollContainer>
      )}
    </VStack>
  );
};
