// src/design-system/components/floorplan/components/floorplan-legend.tsx

import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import {
  STATUS_COLORS_HEX,
  STATUS_LABELS,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorplanLegendProps,
  FloorplanObjectStatus,
  ObjectLegendShape,
  StructureLegendSpec,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { isEmptyArray } from "@/shared/utils/data/array";
import { t } from "@/shared/libs/i18n";
import { CaretDownIcon, CaretUpIcon } from "@phosphor-icons/react";
import { useMemo, useState } from "react";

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
          y={5}
          width={12}
          height={6}
          rx={1}
          fill={fill}
          stroke={color}
          strokeWidth={1.6}
        />
      )}
      {shape === "window" && (
        <rect
          x={2}
          y={5.5}
          width={12}
          height={5}
          rx={1}
          fill={fill}
          stroke={color}
          strokeWidth={1.6}
        />
      )}
      {shape === "stair" && (
        <g>
          <rect
            x={2}
            y={3.5}
            width={12}
            height={9}
            fill={fill}
            stroke={color}
            strokeWidth={1.4}
          />
          <line x1={6} y1={3.5} x2={6} y2={12.5} stroke={color} strokeWidth={1} />
          <line x1={10} y1={3.5} x2={10} y2={12.5} stroke={color} strokeWidth={1} />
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
    </svg>
  );
};

export const FloorplanLegend = (props: FloorplanLegendProps) => {
  // Props
  const { catalog, objects, colorBy, hiddenTypes = {}, onToggleType } = props;

  // Stores
  const { theme } = useThemeStore();

  // States
  const [collapsed, setCollapsed] = useState(true);

  // Derived Values
  const visibleCatalog = useMemo(() => {
    if (!objects || isEmptyArray(objects)) return catalog;
    const presentTypes = new Set(objects.map((o) => o.type));
    return catalog.filter((tpl) => presentTypes.has(tpl.type));
  }, [catalog, objects]);

  const statuses: FloorplanObjectStatus[] = [
    "normal",
    "warning",
    "critical",
    "offline",
  ];

  return (
    <VStack
      bg={"bg.body/90"}
      backdropFilter={"blur(8px)"}
      border={"1px solid"}
      borderColor={"border.subtle"}
      rounded={theme.radii.container}
      p={2.5}
      gap={2}
      maxW={"240px"}
      shadow={"sm"}
    >
      <HStack
        justify={"space-between"}
        align={"center"}
        cursor={"pointer"}
        gap={2}
        onClick={() => setCollapsed((v) => !v)}
      >
        <P fontSize={"xs"} fontWeight={"semibold"}>
          {t["floorplan.legend"]()}
        </P>
        <AppIcon icon={collapsed ? CaretUpIcon : CaretDownIcon} />
      </HStack>

      {!collapsed && (
        <VStack gap={2}>
          <VStack gap={1}>
            <P fontSize={"2xs"} color={"fg.subtle"} fontWeight={"semibold"}>
              {t["floorplan.legend_types"]()}
            </P>
            {visibleCatalog.map((tpl) => {
              const isHidden = Boolean(hiddenTypes[tpl.type]);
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
                    color={tpl.color ?? "#475569"}
                    size={12}
                  />
                  <P fontSize={"xs"} lineClamp={1} noTooltip={true}>
                    {tpl.label}
                  </P>
                </HStack>
              );
            })}
          </VStack>

          {colorBy === "status" && (
            <VStack
              gap={1}
              pt={1.5}
              borderTop={"1px solid"}
              borderColor={"border.subtle"}
            >
              <P fontSize={"2xs"} color={"fg.subtle"} fontWeight={"semibold"}>
                {t["floorplan.legend_status"]()}
              </P>
              <HStack gap={2} wrap={"wrap"}>
                {statuses.map((st) => (
                  <HStack key={st} gap={1} align={"center"}>
                    <Box
                      w={"8px"}
                      h={"8px"}
                      rounded={"full"}
                      bg={STATUS_COLORS_HEX[st]}
                    />
                    <P fontSize={"2xs"} color={"fg.muted"}>
                      {STATUS_LABELS[st]}
                    </P>
                  </HStack>
                ))}
              </HStack>
            </VStack>
          )}
        </VStack>
      )}
    </VStack>
  );
};
