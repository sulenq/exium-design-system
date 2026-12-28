// src/design-system/components/floorplan/components/floorplan-legend.tsx

import { Collapsible } from "@/design-system/components/disclosure/collapsible/collapsible";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import type {
  FloorplanLegendProps,
  ObjectLegendShape,
  StructureLegendSpec,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { resolveObjectLegendColor } from "@/design-system/components/floorplan/utils/floorplan.color.utils";
import { STRUCTURE_2D_COLORS } from "@/design-system/components/floorplan/constants/floorplan.structure-colors.constants";
import { FLOORPLAN_STRUCTURES } from "@/design-system/components/floorplan/constants/floorplan.structures.constants";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { isEmptyArray } from "@/shared/utils/data/array";
import { t } from "@/shared/libs/i18n";
import { CaretDownIcon, CaretUpIcon } from "@phosphor-icons/react";
import { useMemo, useState } from "react";

export function getFloorplan2DStructureLegendItems(): Array<{
  key: string;
  label: string;
  legend: StructureLegendSpec;
}> {
  return [
    {
      key: "wall",
      label: FLOORPLAN_STRUCTURES.wall.getLabel(),
      legend: { shape: "line", color: "#0F172A" },
    },
    {
      key: "glass-wall",
      label: FLOORPLAN_STRUCTURES["glass-wall"].getLabel(),
      legend: FLOORPLAN_STRUCTURES["glass-wall"].legend,
    },
    {
      key: "fence",
      label: FLOORPLAN_STRUCTURES.fence.getLabel(),
      legend: { shape: "dashed-line", color: "#64748B" },
    },
    {
      key: "door",
      label: FLOORPLAN_STRUCTURES.door.getLabel(),
      legend: { shape: "door", color: "#0F172A", fill: "#FB923C" },
    },
    {
      key: "window",
      label: FLOORPLAN_STRUCTURES.window.getLabel(),
      legend: { shape: "window", color: "#0F172A", fill: "#38BDF8" },
    },
    {
      key: "stair",
      label: t["floorplan.tool_stair"](),
      legend: { shape: "stair", color: "#475569", fill: "#E2E8F0" },
    },
    {
      key: "stairwell-hole",
      label: t["floorplan.stairwell_hole"](),
      legend: {
        shape: "stair",
        color: "#64748B",
        fill: "#F1F5F9",
        strokeDasharray: "2.2 1.6",
      },
    },
    {
      key: "decorative",
      label: t["floorplan.decorative_structure"](),
      legend: {
        shape: "block-cube",
        color: STRUCTURE_2D_COLORS.block,
        fill: STRUCTURE_2D_COLORS.blockFill,
      },
    },
  ];
}

export const FloorplanLegend = (props: FloorplanLegendProps) => {
  // Props
  const { catalog, objects, hiddenTypes = {}, onToggleType } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // States
  const [collapsed, setCollapsed] = useState(true);

  // Derived Values
  const visibleCatalog = useMemo(() => {
    if (!objects || isEmptyArray(objects)) return catalog;
    const presentTypes = new Set(objects.map((o) => o.type));
    return catalog.filter((tpl) => presentTypes.has(tpl.type));
  }, [catalog, objects]);

  return (
    <Collapsible.Root
      opened={!collapsed}
      onOpenChange={(d) => setCollapsed(!d.open)}
      layerStyle={"glass"}
      rounded={radii.container}
      w={collapsed ? "140px" : "200px"}
      overflow={"hidden"}
      transition={"width 200ms ease"}
    >
      <Collapsible.Trigger>
        <HStack
          align={"center"}
          justify={"space-between"}
          gap={2}
          w={"full"}
          p={2}
          pl={3}
          cursor={"pointer"}
        >
          <P fontSize={"sm"} fontWeight={"semibold"}>
            {t["floorplan.legend"]()}
          </P>

          <AppIcon icon={collapsed ? CaretUpIcon : CaretDownIcon} size={"sm"} />
        </HStack>
      </Collapsible.Trigger>

      <Collapsible.Content p={3}>
        <VStack gap={2}>
          <VStack gap={1}>
            {visibleCatalog.map((tpl) => {
              const isHidden = Boolean(hiddenTypes[tpl.type]);
              const markerColor =
                colorPalette !== undefined
                  ? resolveObjectLegendColor(tpl.type, tpl.color)
                  : (tpl.color ?? "#475569");
              return (
                <HStack
                  key={tpl.type}
                  gap={2}
                  align={"center"}
                  cursor={onToggleType ? "pointer" : "default"}
                  opacity={isHidden ? 0.45 : 1}
                  onClick={() => onToggleType?.(tpl.type)}
                >
                  <LegendShapeMark
                    shape={tpl.shape}
                    color={markerColor}
                    size={12}
                  />

                  <P fontSize={"xs"} lineClamp={1} noTooltip={true}>
                    {tpl.label}
                  </P>
                </HStack>
              );
            })}
          </VStack>

          <VStack
            gap={1}
            pt={1.5}
            borderTop={"1px solid"}
            borderColor={"border.subtle"}
          >
            <P fontSize={"2xs"} color={"fg.subtle"} fontWeight={"semibold"}>
              {t["floorplan.tab_structure"]().toUpperCase()}
            </P>

            <VStack gap={1}>
              {getFloorplan2DStructureLegendItems().map((entry) => (
                <HStack key={entry.key} gap={2} align={"center"}>
                  <StructureLegendMark legend={entry.legend} size={12} />
                  <P fontSize={"xs"} lineClamp={1} noTooltip={true}>
                    {entry.label}
                  </P>
                </HStack>
              ))}
            </VStack>
          </VStack>
        </VStack>
      </Collapsible.Content>
    </Collapsible.Root>
  );
};

export const LegendShapeMark = (props: {
  shape: ObjectLegendShape;
  color: string;
  size?: number;
}) => {
  // Props
  const { shape, color, size = 12 } = props;

  return (
    <svg
      width={size}
      height={size}
      viewBox={"0 0 16 16"}
      aria-hidden={true}
      style={{ flexShrink: 0 }}
    >
      {shape === "circle" && <circle cx={8} cy={8} r={6} fill={color} />}
      {shape === "square" && (
        <rect x={2.5} y={2.5} width={11} height={11} rx={2} fill={color} />
      )}

      {shape === "triangle" && (
        <polygon points={"8,2 14,13.5 2,13.5"} fill={color} />
      )}

      {shape === "diamond" && (
        <polygon points={"8,1.5 14.5,8 8,14.5 1.5,8"} fill={color} />
      )}

      {shape === "hexagon" && (
        <polygon
          points={"8,1.5 13.8,4.7 13.8,11.3 8,14.5 2.2,11.3 2.2,4.7"}
          fill={color}
        />
      )}
    </svg>
  );
};

export const StructureLegendMark = (props: {
  legend: StructureLegendSpec;
  size?: number;
}) => {
  // Props
  const { legend, size = 13 } = props;
  const { shape, color, fill = "rgba(100, 116, 139, 0.22)" } = legend;

  return (
    <svg
      width={size}
      height={size}
      viewBox={"0 0 16 16"}
      aria-hidden={true}
      style={{ flexShrink: 0 }}
    >
      {shape === "floor" && (
        <polygon
          points={"2.5,3.5 13.5,2.5 13.5,13.5 2.5,12.5"}
          fill={fill}
          stroke={color}
          strokeWidth={1.6}
        />
      )}

      {shape === "line" && (
        <line
          x1={2}
          y1={8}
          x2={14}
          y2={8}
          stroke={color}
          strokeWidth={2.6}
          strokeLinecap={"round"}
        />
      )}

      {shape === "glass-wall" && (
        <line
          x1={2}
          y1={8}
          x2={14}
          y2={8}
          stroke={color}
          strokeWidth={2.2}
          strokeLinecap={"round"}
        />
      )}

      {shape === "dashed-line" && (
        <line
          x1={2}
          y1={8}
          x2={14}
          y2={8}
          stroke={color}
          strokeWidth={2}
          strokeDasharray={"3 2"}
          strokeLinecap={"round"}
        />
      )}

      {shape === "box" && (
        <rect
          x={2.5}
          y={2.5}
          width={11}
          height={11}
          fill={"none"}
          stroke={color}
          strokeWidth={2.2}
        />
      )}

      {shape === "door" && (
        <rect
          x={2}
          y={5.5}
          width={12}
          height={5}
          rx={1}
          fill={fill}
          stroke={color}
          strokeWidth={1.2}
        />
      )}

      {shape === "window" && (
        <rect
          x={1.5}
          y={5.5}
          width={13}
          height={5}
          rx={1}
          fill={fill}
          stroke={color}
          strokeWidth={1.2}
        />
      )}

      {shape === "stair" && (
        <g>
          <rect
            x={1.5}
            y={3.5}
            width={13}
            height={9}
            fill={fill}
            stroke={color}
            strokeWidth={1.3}
            strokeDasharray={legend.strokeDasharray}
          />

          <line
            x1={3.5}
            y1={8}
            x2={10.5}
            y2={8}
            stroke={color}
            strokeWidth={1.3}
            strokeDasharray={legend.strokeDasharray}
          />

          <polygon points={"12.8,8 9.6,5.8 9.6,10.2"} fill={color} />
        </g>
      )}

      {shape === "stair-l" && (
        <path
          d={"M2.5 3 H8 V9.5 H13.5 V13.5 H2.5 Z"}
          fill={fill}
          stroke={color}
          strokeWidth={1.4}
        />
      )}

      {shape === "stair-u" && (
        <path
          d={"M2.5 2.5 H13.5 V13.5 H9.5 V6.5 H6.5 V13.5 H2.5 Z"}
          fill={fill}
          stroke={color}
          strokeWidth={1.4}
        />
      )}

      {shape === "block-cube" && (
        <rect
          x={2.5}
          y={2.5}
          width={11}
          height={11}
          rx={1.5}
          fill={fill}
          stroke={color}
          strokeWidth={1.6}
        />
      )}

      {shape === "block-ramp" && (
        <polygon
          points={"2.5,13.5 13.5,13.5 13.5,2.5"}
          fill={fill}
          stroke={color}
          strokeWidth={1.5}
        />
      )}

      {shape === "block-cylinder" && (
        <circle
          cx={8}
          cy={8}
          r={5.5}
          fill={fill}
          stroke={color}
          strokeWidth={1.6}
        />
      )}

      {shape === "block-prism" && (
        <polygon
          points={"8,2.5 13.8,13 2.2,13"}
          fill={fill}
          stroke={color}
          strokeWidth={1.5}
        />
      )}

      {shape === "label" && (
        <g>
          <rect
            x={1.5}
            y={4}
            width={13}
            height={8}
            rx={3}
            fill={fill}
            stroke={color}
            strokeWidth={1.4}
          />

          <line
            x1={4.5}
            y1={8}
            x2={11.5}
            y2={8}
            stroke={color}
            strokeWidth={1.4}
            strokeLinecap={"round"}
          />
        </g>
      )}
    </svg>
  );
};
