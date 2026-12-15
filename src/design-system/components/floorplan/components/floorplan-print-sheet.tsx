// src/design-system/components/floorplan/components/floorplan-print-sheet.tsx

import { Logo } from "@/design-system/components/branding/logo/logo";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { getStairwellHolesForFloor } from "@/design-system/components/floorplan/utils/floorplan-geometry.utils";
import { P } from "@/design-system/components/typography/p/p";
import { PrintLayout } from "@/design-system/components/utilities/print-layout/print-layout";
import {
  LegendShapeMark,
  StructureLegendMark,
} from "@/design-system/components/floorplan/components/floorplan-legend";
import {
  floorPolygonToSvgPath,
  getEffectiveFloorPolygons,
} from "@/design-system/components/floorplan/utils/floorplan-polygon.utils";
import { STRUCTURE_2D_COLORS } from "@/design-system/components/floorplan/constants/structure-colors.constants";
import { STRUCTURE_SSOT_REGISTRY } from "@/design-system/components/floorplan/registries/structure-ssot.registry";
import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_STAIR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  STATUS_COLORS_HEX,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorRoomLabel2D,
  FloorplanObjectTemplate,
  FloorplanPrintSheetProps,
  PrintLabelCalloutItem,
  StructureLegendSpec,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { clusterObjects2D } from "@/design-system/components/floorplan/utils/floorplan-geometry.utils";
import { decomposeStairParts } from "@/design-system/components/floorplan/utils/floorplan-stair-3d.utils";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";

const SHEET_W_MM = 281;
const SHEET_H_MM = 174;
const PLAN_W_MM = 196;
const GUTTER_START_MM = 197.5;
const GUTTER_END_MM = 206.5;
const RIGHT_COL_X_MM = 208;
const RIGHT_COL_W_MM = 73;
const LABEL_HEADER_MM = 6;

function buildLabelCallouts(
  labels: FloorRoomLabel2D[],
  viewW: number,
  viewH: number,
): { items: PrintLabelCalloutItem[]; rowHeightMm: number } {
  if (isEmptyArray(labels)) {
    return { items: [], rowHeightMm: 6 };
  }

  const scale = Math.min(PLAN_W_MM / viewW, SHEET_H_MM / viewH);
  const svgOffX = (PLAN_W_MM - viewW * scale) / 2;
  const svgOffY = (SHEET_H_MM - viewH * scale) / 2;

  // Map world coordinates to exact mm positions in the print body and sort top-to-bottom
  const mapped = labels
    .map((label) => ({
      label,
      dotX: svgOffX + (label.x + viewW / 2) * scale,
      dotY: svgOffY + (label.z + viewH / 2) * scale,
    }))
    .sort((a, b) => a.dotY - b.dotY || a.dotX - b.dotX);

  // Stagger exitY slightly when dots share nearly the same horizontal line so leader lines do not cross dots
  const withExit = mapped.map((item, idx) => {
    let exitY = item.dotY;
    for (let j = idx + 1; j < mapped.length; j++) {
      if (Math.abs(mapped[j].dotY - exitY) < 3.2) {
        exitY = Math.max(2, exitY - 3.4);
      }
    }
    return { ...item, exitY };
  });

  withExit.sort((a, b) => a.exitY - b.exitY || a.dotX - b.dotX);

  const rowHeightMm = Math.min(6.5, Math.max(4.4, 92 / withExit.length));
  const itemsWithRow = withExit.map((item, idx) => ({
    ...item,
    rowY: LABEL_HEADER_MM + idx * rowHeightMm + rowHeightMm / 2,
  }));

  const upIndices = itemsWithRow
    .map((it, idx) => (it.exitY > it.rowY ? idx : -1))
    .filter((i) => i >= 0);
  const downIndices = itemsWithRow
    .map((it, idx) => (it.exitY <= it.rowY ? idx : -1))
    .filter((i) => i >= 0);

  const gutterSpan = GUTTER_END_MM - GUTTER_START_MM;
  const items: PrintLabelCalloutItem[] = itemsWithRow.map((it, idx) => {
    const upPos = upIndices.indexOf(idx);
    const downPos = downIndices.indexOf(idx);
    const gutterX =
      upPos >= 0
        ? GUTTER_START_MM + ((upPos + 1) / (upIndices.length + 1)) * gutterSpan
        : GUTTER_END_MM -
          ((downPos + 1) / (downIndices.length + 1)) * gutterSpan;
    return { ...it, gutterX };
  });

  return { items, rowHeightMm };
}

/**
 * Renders 1 floor per A4 landscape page for physical/PDF printing.
 */
export const FloorplanPrintSheet = (props: FloorplanPrintSheetProps) => {
  // Props
  const {
    floors,
    objects,
    catalog,
    title = t["floorplan.default_title"](),
    northAngleDeg = 0,
  } = props;

  const templateMap = new Map<string, FloorplanObjectTemplate>();
  for (const tpl of catalog) templateMap.set(tpl.type, tpl);
  const printStructureLegendItems: Array<{
    key: string;
    label: string;
    legend: StructureLegendSpec;
  }> = [
    {
      key: "wall",
      label: STRUCTURE_SSOT_REGISTRY.wall.getLabel(),
      legend: { shape: "line", color: "#0F172A" },
    },
    {
      key: "glass-wall",
      label: STRUCTURE_SSOT_REGISTRY["glass-wall"].getLabel(),
      legend: STRUCTURE_SSOT_REGISTRY["glass-wall"].legend,
    },
    {
      key: "fence",
      label: STRUCTURE_SSOT_REGISTRY.fence.getLabel(),
      legend: { shape: "dashed-line", color: "#64748B" },
    },
    {
      key: "door",
      label: STRUCTURE_SSOT_REGISTRY.door.getLabel(),
      legend: { shape: "door", color: "#0F172A", fill: "#FB923C" },
    },
    {
      key: "window",
      label: STRUCTURE_SSOT_REGISTRY.window.getLabel(),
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

  return (
    <PrintLayout
      pageSize={"A4"}
      orientation={"landscape"}
      columns={1}
      margin={"0mm"}
    >
      {floors.map((floor, idx) => {
        const floorObjs = objects.filter((o) => o.floorId === floor.id);
        const clusters = clusterObjects2D(floorObjs);
        const pad = 2;
        const viewW = floor.width + pad * 2;
        const viewH = floor.depth + pad * 2;
        const isLast = idx === floors.length - 1;
        const { items: labelCallouts, rowHeightMm } = buildLabelCallouts(
          floor.labels ?? [],
          viewW,
          viewH,
        );

        return (
          <VStack
            key={floor.id}
            w={"full"}
            p={"8mm"}
            bg={"#FFFFFF"}
            color={"#0F172A"}
            gap={2}
            css={{
              breakAfter: isLast ? "auto" : "page",
              pageBreakAfter: isLast ? "auto" : "always",
            }}
          >
            <HStack justify={"space-between"} align={"center"} w={"full"}>
              <HStack gap={2} align={"center"}>
                <Logo boxSize={18} />
                <P fontWeight={"bold"} fontSize={"md"} color={"#0F172A"}>
                  {`${title} — Lt. ${floor.level} · ${floor.name}`}
                </P>
              </HStack>
              <P fontSize={"xs"} color={"#475569"}>
                {`${floor.width}m × ${floor.depth}m · ${floorObjs.length} object`}
              </P>
            </HStack>

            <Box
              pos={"relative"}
              w={`${SHEET_W_MM}mm`}
              h={`${SHEET_H_MM}mm`}
              flexShrink={0}
            >
              {/* Left: Floorplan Drawing */}
              <Box
                pos={"absolute"}
                left={0}
                top={0}
                w={`${PLAN_W_MM}mm`}
                h={`${SHEET_H_MM}mm`}
                border={"1px solid #CBD5E1"}
                bg={"white"}
              >
                <svg
                  viewBox={`${-viewW / 2} ${-viewH / 2} ${viewW} ${viewH}`}
                  preserveAspectRatio={"xMidYMid meet"}
                  style={{ width: "100%", height: "100%" }}
                >
                  {getEffectiveFloorPolygons(floor).map((poly) => (
                    <path
                      key={poly.id}
                      d={floorPolygonToSvgPath(poly)}
                      fillRule={"evenodd"}
                      fill={poly.color || "#F8FAFC"}
                      stroke={"#475569"}
                      strokeWidth={0.14}
                    />
                  ))}

                  {getStairwellHolesForFloor(floor, floors).map((st) => {
                    const { flights, landings } = decomposeStairParts(st);
                    return (
                      <g key={`hole-${st.id}`} opacity={0.45}>
                        {flights.map((f, fIdx) => {
                          const dx = f.x2 - f.x1;
                          const dz = f.z2 - f.z1;
                          const len = Math.hypot(dx, dz);
                          if (len < 0.2) return null;
                          const angle = (Math.atan2(dz, dx) * 180) / Math.PI;
                          return (
                            <g
                              key={`hole-flight-${fIdx}`}
                              transform={`translate(${f.x1}, ${f.z1}) rotate(${angle})`}
                            >
                              <rect
                                x={0}
                                y={-DEFAULT_STAIR_WIDTH / 2}
                                width={len}
                                height={DEFAULT_STAIR_WIDTH}
                                fill={"#F1F5F9"}
                                stroke={"#64748B"}
                                strokeWidth={0.06}
                                strokeDasharray={"0.14 0.1"}
                              />
                              <line
                                x1={0.15}
                                y1={0}
                                x2={Math.max(0.25, len - 0.2)}
                                y2={0}
                                stroke={"#64748B"}
                                strokeWidth={0.06}
                                strokeDasharray={"0.14 0.1"}
                              />
                              <polygon
                                points={`${len - 0.12},0 ${len - 0.4},-0.2 ${len - 0.4},0.2`}
                                fill={"#64748B"}
                              />
                            </g>
                          );
                        })}
                        {landings.map((l, lIdx) => (
                          <rect
                            key={`hole-landing-${lIdx}`}
                            transform={`translate(${l.cx}, ${l.cz}) rotate(${l.angleDeg})`}
                            x={-l.w / 2}
                            y={-l.d / 2}
                            width={l.w}
                            height={l.d}
                            fill={"#F1F5F9"}
                            stroke={"#64748B"}
                            strokeWidth={0.06}
                            strokeDasharray={"0.14 0.1"}
                          />
                        ))}
                      </g>
                    );
                  })}

                  {(floor.stairs ?? []).map((st) => {
                    const { flights, landings } = decomposeStairParts(st);
                    return (
                      <g key={st.id}>
                        {flights.map((f, fIdx) => {
                          const len = Math.hypot(f.x2 - f.x1, f.z2 - f.z1);
                          if (len < 0.2) return null;
                          const angle =
                            (Math.atan2(f.z2 - f.z1, f.x2 - f.x1) * 180) /
                            Math.PI;
                          return (
                            <g
                              key={`stair-flight-${fIdx}`}
                              transform={`translate(${f.x1}, ${f.z1}) rotate(${angle})`}
                            >
                              <rect
                                x={0}
                                y={-DEFAULT_STAIR_WIDTH / 2}
                                width={len}
                                height={DEFAULT_STAIR_WIDTH}
                                fill={"#E2E8F0"}
                                stroke={"#475569"}
                                strokeWidth={0.08}
                              />
                              <line
                                x1={len * 0.08}
                                y1={0}
                                x2={len * 0.92}
                                y2={0}
                                stroke={"#475569"}
                                strokeWidth={0.06}
                              />
                              <polyline
                                points={`${len * 0.92 - 0.24},-0.18 ${len * 0.92},0 ${len * 0.92 - 0.24},0.18`}
                                fill={"none"}
                                stroke={"#475569"}
                                strokeWidth={0.06}
                              />
                            </g>
                          );
                        })}
                        {landings.map((l, lIdx) => (
                          <rect
                            key={`stair-landing-${lIdx}`}
                            transform={`translate(${l.cx}, ${l.cz}) rotate(${l.angleDeg})`}
                            x={-l.w / 2}
                            y={-l.d / 2}
                            width={l.w}
                            height={l.d}
                            fill={"#E2E8F0"}
                            stroke={"#475569"}
                            strokeWidth={0.08}
                          />
                        ))}
                      </g>
                    );
                  })}

                  {(floor.blocks ?? []).map((blk) => {
                    const angleDeg = (-blk.rotationY * 180) / Math.PI;
                    const hw = blk.width / 2;
                    const hd = blk.depth / 2;
                    return (
                      <g
                        key={blk.id}
                        transform={`translate(${blk.x}, ${blk.z}) rotate(${angleDeg})`}
                      >
                        {blk.kind === "block-cylinder" && (
                          <ellipse
                            cx={0}
                            cy={0}
                            rx={hw}
                            ry={hd}
                            fill={STRUCTURE_2D_COLORS.blockFill}
                            stroke={STRUCTURE_2D_COLORS.block}
                            strokeWidth={0.08}
                          />
                        )}
                        {blk.kind === "block-prism" && (
                          <polygon
                            points={`0,${-hd} ${hw},${hd} ${-hw},${hd}`}
                            fill={STRUCTURE_2D_COLORS.blockFill}
                            stroke={STRUCTURE_2D_COLORS.block}
                            strokeWidth={0.08}
                          />
                        )}
                        {(blk.kind === "block-cube" ||
                          blk.kind === "block-ramp") && (
                          <rect
                            x={-hw}
                            y={-hd}
                            width={blk.width}
                            height={blk.depth}
                            fill={STRUCTURE_2D_COLORS.blockFill}
                            stroke={STRUCTURE_2D_COLORS.block}
                            strokeWidth={0.08}
                          />
                        )}
                      </g>
                    );
                  })}

                  {floor.segments.map((seg) => (
                    <g key={seg.id}>
                      <line
                        x1={seg.x1}
                        y1={seg.z1}
                        x2={seg.x2}
                        y2={seg.z2}
                        stroke={
                          seg.kind === "glass-wall"
                            ? STRUCTURE_2D_COLORS.glassWall
                            : seg.kind === "fence"
                              ? "#64748B"
                              : "#0F172A"
                        }
                        strokeWidth={seg.kind === "fence" ? 0.14 : 0.24}
                        strokeDasharray={
                          seg.kind === "fence" ? "0.28 0.2" : undefined
                        }
                        strokeLinecap={"round"}
                      />
                      {(seg.openings ?? []).map((op) => {
                        const opW =
                          op.width ??
                          (op.kind === "door"
                            ? DEFAULT_DOOR_WIDTH
                            : DEFAULT_WINDOW_WIDTH);
                        const ox = seg.x1 + op.offsetRatio * (seg.x2 - seg.x1);
                        const oz = seg.z1 + op.offsetRatio * (seg.z2 - seg.z1);
                        const angle =
                          (Math.atan2(seg.z2 - seg.z1, seg.x2 - seg.x1) * 180) /
                          Math.PI;
                        return (
                          <rect
                            key={op.id}
                            transform={`translate(${ox}, ${oz}) rotate(${angle})`}
                            x={-opW / 2}
                            y={-0.16}
                            width={opW}
                            height={0.32}
                            fill={op.kind === "door" ? "#FB923C" : "#38BDF8"}
                            stroke={"#0F172A"}
                            strokeWidth={0.05}
                          />
                        );
                      })}
                    </g>
                  ))}

                  {clusters.map((c) => (
                    <g key={c.id}>
                      {c.objects.map((obj, oIdx) => {
                        const tpl = templateMap.get(obj.type);
                        const color =
                          obj.status && obj.status !== "normal"
                            ? STATUS_COLORS_HEX[obj.status]
                            : (tpl?.color ?? "#3B82F6");
                        const stepZ = 0.42;
                        const offsetZ =
                          c.objects.length > 1
                            ? -((oIdx - (c.objects.length - 1) / 2) * stepZ)
                            : 0;
                        const r = 0.4;
                        const shape = tpl?.shape ?? "circle";
                        return (
                          <g
                            key={obj.id}
                            transform={`translate(${c.x}, ${c.z + offsetZ})`}
                          >
                            {shape === "square" && (
                              <rect
                                x={-r}
                                y={-r}
                                width={r * 2}
                                height={r * 2}
                                rx={0.08}
                                fill={color}
                                stroke={"#FFFFFF"}
                                strokeWidth={0.1}
                              />
                            )}
                            {shape === "triangle" && (
                              <polygon
                                points={`0,${-r * 1.1} ${r * 1.05},${r * 0.9} ${-r * 1.05},${r * 0.9}`}
                                fill={color}
                                stroke={"#FFFFFF"}
                                strokeWidth={0.1}
                              />
                            )}
                            {shape === "diamond" && (
                              <polygon
                                points={`0,${-r * 1.15} ${r * 1.15},0 0,${r * 1.15} ${-r * 1.15},0`}
                                fill={color}
                                stroke={"#FFFFFF"}
                                strokeWidth={0.1}
                              />
                            )}
                            {shape === "hexagon" && (
                              <polygon
                                points={`0,${-r} ${(r * 0.87).toFixed(2)},${(-r * 0.5).toFixed(2)} ${(r * 0.87).toFixed(2)},${(r * 0.5).toFixed(2)} 0,${r} ${(-r * 0.87).toFixed(2)},${(r * 0.5).toFixed(2)} ${(-r * 0.87).toFixed(2)},${(-r * 0.5).toFixed(2)}`}
                                fill={color}
                                stroke={"#FFFFFF"}
                                strokeWidth={0.1}
                              />
                            )}
                            {shape === "circle" && (
                              <circle
                                r={r}
                                fill={color}
                                stroke={"#FFFFFF"}
                                strokeWidth={0.1}
                              />
                            )}
                          </g>
                        );
                      })}
                    </g>
                  ))}
                </svg>

                <Box
                  pos={"absolute"}
                  bottom={3}
                  left={3}
                  w={"40px"}
                  h={"40px"}
                  bg={"#FFFFFF"}
                  border={"1px solid #CBD5E1"}
                  rounded={"full"}
                  display={"flex"}
                  alignItems={"center"}
                  justifyContent={"center"}
                >
                  <svg
                    viewBox={"0 0 40 40"}
                    width={"100%"}
                    height={"100%"}
                    style={{ transform: `rotate(${northAngleDeg}deg)` }}
                  >
                    <polygon
                      points={"20,11 16.5,20 23.5,20"}
                      fill={"#EF4444"}
                    />
                    <polygon
                      points={"20,31 16.5,20 23.5,20"}
                      fill={"#94A3B8"}
                    />
                    <text
                      x={20}
                      y={9}
                      textAnchor={"middle"}
                      fontSize={7.5}
                      fontWeight={800}
                      fill={"#0F172A"}
                    >
                      {"U"}
                    </text>
                  </svg>
                </Box>
              </Box>

              {/* Right: Area Label List (top) & Legend (bottom) */}
              <VStack
                pos={"absolute"}
                left={`${RIGHT_COL_X_MM}mm`}
                top={0}
                w={`${RIGHT_COL_W_MM}mm`}
                h={`${SHEET_H_MM}mm`}
                justify={"space-between"}
                gap={2}
              >
                <VStack w={"full"}>
                  <HStack
                    h={`${LABEL_HEADER_MM}mm`}
                    align={"center"}
                    borderBottom={"1px solid #CBD5E1"}
                  >
                    <P fontSize={"xs"} fontWeight={"bold"} color={"#0F172A"}>
                      {t["floorplan.area_labels"]()}
                    </P>
                  </HStack>

                  {isEmptyArray(labelCallouts) && (
                    <P fontSize={"2xs"} color={"#64748B"} pt={1.5}>
                      {t["floorplan.no_labels_found"]()}
                    </P>
                  )}

                  {!isEmptyArray(labelCallouts) &&
                    labelCallouts.map(({ label }) => (
                      <HStack
                        key={label.id}
                        h={`${rowHeightMm}mm`}
                        align={"center"}
                        pl={2}
                        w={"full"}
                      >
                        <P
                          fontSize={"2xs"}
                          fontWeight={"medium"}
                          color={"#0F172A"}
                          lineClamp={1}
                          noTooltip={true}
                        >
                          {label.text.trim() ||
                            t["floorplan.default_label_prefix"]()}
                        </P>
                      </HStack>
                    ))}
                </VStack>

                <VStack
                  w={"full"}
                  border={"1px solid #CBD5E1"}
                  bg={"#F8FAFC"}
                  p={2}
                  gap={1.5}
                >
                  <P fontSize={"xs"} fontWeight={"bold"} color={"#0F172A"}>
                    {t["floorplan.legend"]()}
                  </P>

                  <Box
                    display={"grid"}
                    gridTemplateColumns={"repeat(2, minmax(0, 1fr))"}
                    gap={1}
                    w={"full"}
                  >
                    {catalog.map((tpl) => (
                      <HStack key={tpl.type} gap={1} align={"center"} minW={0}>
                        <LegendShapeMark
                          shape={tpl.shape}
                          color={tpl.color ?? "#475569"}
                          size={9}
                        />
                        <P
                          fontSize={"2xs"}
                          color={"#0F172A"}
                          lineClamp={1}
                          noTooltip={true}
                        >
                          {tpl.label}
                        </P>
                      </HStack>
                    ))}
                    {printStructureLegendItems.map((entry) => (
                      <HStack key={entry.key} gap={1} align={"center"} minW={0}>
                        <StructureLegendMark legend={entry.legend} size={9} />
                        <P
                          fontSize={"2xs"}
                          color={"#0F172A"}
                          lineClamp={1}
                          noTooltip={true}
                        >
                          {entry.label}
                        </P>
                      </HStack>
                    ))}
                  </Box>
                </VStack>
              </VStack>

              {/* Overlay Leader Lines pointing each Area dot to its label row */}
              {!isEmptyArray(labelCallouts) && (
                <Box pos={"absolute"} inset={0} pointerEvents={"none"}>
                  <svg
                    viewBox={`0 0 ${SHEET_W_MM} ${SHEET_H_MM}`}
                    width={"100%"}
                    height={"100%"}
                  >
                    {labelCallouts.map(
                      ({ label, dotX, dotY, exitY, rowY, gutterX }) => {
                        const points =
                          Math.abs(exitY - dotY) > 0.2
                            ? `${dotX},${dotY} ${dotX},${exitY} ${gutterX},${exitY} ${gutterX},${rowY} ${RIGHT_COL_X_MM},${rowY}`
                            : `${dotX},${dotY} ${gutterX},${dotY} ${gutterX},${rowY} ${RIGHT_COL_X_MM},${rowY}`;
                        return (
                          <g key={`callout-${label.id}`}>
                            <polyline
                              points={points}
                              fill={"none"}
                              stroke={"#FFFFFF"}
                              strokeWidth={0.95}
                              strokeOpacity={0.9}
                              strokeLinecap={"round"}
                              strokeLinejoin={"round"}
                            />
                            <polyline
                              points={points}
                              fill={"none"}
                              stroke={"#334155"}
                              strokeWidth={0.32}
                              strokeLinecap={"round"}
                              strokeLinejoin={"round"}
                            />
                            <circle
                              cx={dotX}
                              cy={dotY}
                              r={1.35}
                              fill={"#FFFFFF"}
                            />
                            <circle
                              cx={dotX}
                              cy={dotY}
                              r={0.85}
                              fill={"#0F172A"}
                            />
                            <circle
                              cx={RIGHT_COL_X_MM}
                              cy={rowY}
                              r={0.65}
                              fill={"#0F172A"}
                            />
                          </g>
                        );
                      },
                    )}
                  </svg>
                </Box>
              )}
            </Box>
          </VStack>
        );
      })}
    </PrintLayout>
  );
};
