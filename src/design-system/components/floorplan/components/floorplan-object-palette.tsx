// src/design-system/components/floorplan/components/floorplan-object-palette.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { Tabs } from "@/design-system/components/disclosure/tabs/tabs";
import { LegendShapeMark } from "@/design-system/components/floorplan/components/floorplan-legend";
import type {
  Floorplan2DTool,
  FloorplanObjectPaletteProps,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { SimpleGrid } from "@/design-system/components/layout/grid/grid";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import {
  AppWindowIcon,
  CubeIcon,
  CursorIcon,
  DoorOpenIcon,
  MapTrifoldIcon,
  StairsIcon,
  WallIcon,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";

export const FloorplanObjectPalette = (props: FloorplanObjectPaletteProps) => {
  // Props
  const {
    catalog,
    activePlacementType,
    onSelectPlacementType,
    activeTool,
    onSelectTool,
  } = props;

  // Stores
  const { theme } = useThemeStore();

  // States
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"objects" | "structure">("objects");

  const structureTools: Array<{
    tool: Floorplan2DTool;
    label: string;
    icon: typeof CursorIcon;
  }> = [
    { tool: "select", label: t["floorplan.tool_select"](), icon: CursorIcon },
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
      p={3}
      gap={3}
    >
      <Tabs.Root
        value={tab}
        onValueChange={(e) => setTab(e.value as "objects" | "structure")}
        size={"sm"}
        variant={"enclosed"}
        w={"full"}
      >
        <HStack justify={"space-between"} align={"center"} mb={2}>
          <Tabs.List gap={0}>
            <Tooltip content={t["floorplan.object_list"]()}>
              <Tabs.Trigger
                value={"objects"}
                aria-label={t["floorplan.object_list"]()}
              >
                <AppIcon icon={CubeIcon} />
              </Tabs.Trigger>
            </Tooltip>
            <Tooltip content={"Elemen Denah"}>
              <Tabs.Trigger value={"structure"} aria-label={"Elemen Denah"}>
                <AppIcon icon={MapTrifoldIcon} />
              </Tabs.Trigger>
            </Tooltip>
          </Tabs.List>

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

        <Tabs.Content value={"structure"} p={0}>
          <SimpleGrid columns={3} gap={2} w={"full"}>
            {structureTools.map(({ tool, label, icon }) => {
              const isActive = activeTool === tool && !activePlacementType;
              return (
                <IconButton
                  key={tool}
                  size={"sm"}
                  variant={isActive ? "solid" : "outline"}
                  primary={isActive}
                  aria-label={label}
                  tooltip={label}
                  onClick={() => onSelectTool?.(tool)}
                >
                  <AppIcon icon={icon} />
                </IconButton>
              );
            })}
          </SimpleGrid>
        </Tabs.Content>

        <Tabs.Content value={"objects"} p={0}>
          <VStack gap={2} w={"full"}>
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
              <VScrollContainer gap={1} w={"full"}>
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
        </Tabs.Content>
      </Tabs.Root>
    </VStack>
  );
};
