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
import { STRUCTURE_SSOT_LIST } from "@/design-system/components/floorplan/registries/structure-ssot.registry";
import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_STAIR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  STATUS_COLORS_HEX,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorplanObjectTemplate,
  FloorplanPrintSheetProps,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { clusterObjects2D } from "@/design-system/components/floorplan/utils/floorplan-geometry.utils";
import { decomposeStairParts } from "@/design-system/components/floorplan/utils/floorplan-stair-3d.utils";
import { t } from "@/shared/libs/i18n";

/**
 * Renders 1 floor per A4 landscape page for physical/PDF printing.
 */
export const FloorplanPrintSheet = (props: FloorplanPrintSheetProps) => {
  // Props
  const {
    floors,
    objects,
    catalog,
    legendColorBy,
    title = t["floorplan.default_title"](),
    northAngleDeg = 0,
  } = props;

  const templateMap = new Map<string, FloorplanObjectTemplate>();
  for (const tpl of catalog) templateMap.set(tpl.type, tpl);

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
        const printPxPerMeter = Math.min(1062 / viewW, 484 / viewH) || 15;
        const printLabelInvScale = 1 / printPxPerMeter;
        const isLast = idx === floors.length - 1;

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
                  {`${title} — ${floor.name}`}
                </P>
              </HStack>
              <P fontSize={"xs"} color={"#475569"}>
                {`${floor.width}m × ${floor.depth}m · ${floorObjs.length} object`}
              </P>
            </HStack>

            <Box
              pos={"relative"}
              w={"full"}
              h={"128mm"}
              border={"1px solid #CBD5E1"}
              bg={"white"}
            >
              <svg
                viewBox={`${-viewW / 2} ${-viewH / 2} ${viewW} ${viewH}`}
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
                      {flights.map((f, idx) => {
                        const dx = f.x2 - f.x1;
                        const dz = f.z2 - f.z1;
                        const len = Math.hypot(dx, dz);
                        if (len < 0.2) return null;
                        const angle = (Math.atan2(dz, dx) * 180) / Math.PI;
                        return (
                          <g
                            key={`hole-flight-${idx}`}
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
                      {landings.map((l, idx) => (
                        <rect
                          key={`hole-landing-${idx}`}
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
                      {flights.map((f, idx) => {
                        const len = Math.hypot(f.x2 - f.x1, f.z2 - f.z1);
                        if (len < 0.2) return null;
                        const angle =
                          (Math.atan2(f.z2 - f.z1, f.x2 - f.x1) * 180) /
                          Math.PI;
                        return (
                          <g
                            key={`stair-flight-${idx}`}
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
                      {landings.map((l, idx) => (
                        <rect
                          key={`stair-landing-${idx}`}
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
                      {(blk.kind === "block-cube" || blk.kind === "block-ramp") && (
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

                {(floor.labels ?? []).map((lbl) => {
                  const text = lbl.text.trim() || "Area";
                  const pillW = Math.max(60, text.length * 10 + 24);
                  const pillH = 30;
                  return (
                    <g
                      key={lbl.id}
                      transform={`translate(${lbl.x}, ${lbl.z}) scale(${printLabelInvScale})`}
                    >
                      <rect
                        x={-pillW / 2}
                        y={-pillH / 2}
                        width={pillW}
                        height={pillH}
                        rx={pillH / 2}
                        fill={"#FFFFFF"}
                        stroke={"#0F172A"}
                        strokeWidth={1.2}
                      />
                      <text
                        x={0}
                        y={1}
                        textAnchor={"middle"}
                        dominantBaseline={"middle"}
                        fontSize={16}
                        fontWeight={600}
                        fill={"#0F172A"}
                      >
                        {text}
                      </text>
                    </g>
                  );
                })}

                {clusters.map((c) => (
                  <g key={c.id}>
                    {c.objects.map((obj, idx) => {
                      const tpl = templateMap.get(obj.type);
                      const color =
                        legendColorBy === "category"
                          ? (tpl?.color ?? "#3B82F6")
                          : STATUS_COLORS_HEX[obj.status ?? "normal"];
                      const stepZ = 0.42;
                      const offsetZ =
                        c.objects.length > 1
                          ? -((idx - (c.objects.length - 1) / 2) * stepZ)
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
                w={"42px"}
                h={"42px"}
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
                  <polygon points={"20,11 16.5,20 23.5,20"} fill={"#EF4444"} />
                  <polygon points={"20,31 16.5,20 23.5,20"} fill={"#94A3B8"} />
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

            <HStack gap={3} wrap={"wrap"} w={"full"}>
              {catalog.map((tpl) => (
                <HStack key={tpl.type} gap={1} align={"center"}>
                  <LegendShapeMark
                    shape={tpl.shape}
                    color={tpl.color ?? "#475569"}
                    size={10}
                  />
                  <P fontSize={"2xs"} color={"#0F172A"}>
                    {tpl.label}
                  </P>
                </HStack>
              ))}
              {STRUCTURE_SSOT_LIST.map((entry) => (
                <HStack key={entry.key} gap={1} align={"center"}>
                  <StructureLegendMark legend={entry.legend} size={10} />
                  <P fontSize={"2xs"} color={"#0F172A"}>
                    {entry.getLabel()}
                  </P>
                </HStack>
              ))}
            </HStack>
          </VStack>
        );
      })}
    </PrintLayout>
  );
};
