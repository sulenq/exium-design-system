// src/design-system/components/floorplan/utils/floorplan-structure-actions.utils.ts

import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  STANDARD_DECORATIVE_BLOCK_HEIGHT,
  STANDARD_FENCE_THICKNESS,
  STANDARD_WALL_THICKNESS,
  STRUCTURE_GRID_SNAP_STEP,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import { FLOORPLAN_STRUCTURES } from "@/design-system/components/floorplan/constants/floorplan.structures.constants";
import type {
  DecorativeBlockKind,
  EyedropperStairTemplate,
  FloorDecorativeBlock2D,
  FloorPlanData,
  FloorRoomLabel2D,
  FloorStair2D,
  FloorStairShape,
  FloorStructureSegment2D,
  Floorplan2DTool,
  FloorplanPoint2D,
  PlacedFloorplanObject,
  SelectedStructureItem,
  StructureSegmentKind,
  WallOpening2D,
  WallOpeningKind,
  WallSnapMatch,
  WallSnapOptions,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  createDefaultStair,
  createStairFromTemplate,
} from "@/design-system/components/floorplan/utils/floorplan.stair-3d.utils";
import { t } from "@/shared/libs/i18n";

export function getStructureToolHint(
  tool: Floorplan2DTool,
  view: "2d" | "3d",
): string {
  if (tool === "select") return t["floorplan.draw_hint_2d"]();
  const entry = FLOORPLAN_STRUCTURES[tool];
  if (entry.interaction === "draw-polygon") {
    return t["floorplan.draw_polygon_hint"]();
  }
  if (entry.interaction === "draw") {
    return t["floorplan.draw_hint_2d"]();
  }
  return view === "2d"
    ? t["floorplan.placement_hint_2d"]({ label: entry.getLabel() })
    : t["floorplan.placement_hint"]({ label: entry.getLabel() });
}

export function toolToStairShape(
  tool: Floorplan2DTool,
): FloorStairShape | null {
  if (tool === "stair" || tool === "stair-l" || tool === "stair-u") {
    return tool;
  }
  return null;
}

export function toolToBlockKind(
  tool: Floorplan2DTool,
): DecorativeBlockKind | null {
  if (
    tool === "block-cube" ||
    tool === "block-ramp" ||
    tool === "block-cylinder" ||
    tool === "block-prism"
  ) {
    return tool;
  }
  return null;
}

export function createDefaultBlock(
  kind: DecorativeBlockKind,
  x: number,
  z: number,
): FloorDecorativeBlock2D {
  return {
    id: `blk-${crypto.randomUUID().slice(0, 8)}`,
    kind,
    x,
    z,
    width: kind === "block-ramp" ? 2.0 : 1.0,
    depth: 1.0,
    height: STANDARD_DECORATIVE_BLOCK_HEIGHT,
    rotationY: 0,
  };
}

export function snapBlockToLotAndGrid(
  block: Pick<FloorDecorativeBlock2D, "width" | "depth" | "rotationY">,
  rawCenterX: number,
  rawCenterZ: number,
  floorWidth: number,
  floorDepth: number,
  step = STRUCTURE_GRID_SNAP_STEP,
): { x: number; z: number } {
  const cos = Math.abs(Math.cos(block.rotationY));
  const sin = Math.abs(Math.sin(block.rotationY));
  const spanX = block.width * cos + block.depth * sin;
  const spanZ = block.width * sin + block.depth * cos;
  const halfSpanX = spanX / 2;
  const halfSpanZ = spanZ / 2;

  const snappedX =
    step > 0
      ? Math.round(rawCenterX / Math.min(step, 0.25)) * Math.min(step, 0.25)
      : rawCenterX;
  const snappedZ =
    step > 0
      ? Math.round(rawCenterZ / Math.min(step, 0.25)) * Math.min(step, 0.25)
      : rawCenterZ;

  const hw = floorWidth / 2;
  const hd = floorDepth / 2;
  const minX = spanX <= floorWidth ? -hw + halfSpanX : -hw;
  const maxX = spanX <= floorWidth ? hw - halfSpanX : hw;
  const minZ = spanZ <= floorDepth ? -hd + halfSpanZ : -hd;
  const maxZ = spanZ <= floorDepth ? hd - halfSpanZ : hd;

  return {
    x: Number(Math.max(minX, Math.min(maxX, snappedX)).toFixed(4)),
    z: Number(Math.max(minZ, Math.min(maxZ, snappedZ)).toFixed(4)),
  };
}

export function appendBlockToFloor(
  floor: FloorPlanData,
  kind: DecorativeBlockKind,
  x: number,
  z: number,
  overrides?: Partial<
    Pick<
      FloorDecorativeBlock2D,
      "width" | "depth" | "height" | "elevation" | "rotationY"
    >
  > | null,
  disableSnap = false,
): { nextFloor: FloorPlanData; block: FloorDecorativeBlock2D } {
  const draft: FloorDecorativeBlock2D = {
    ...createDefaultBlock(kind, x, z),
    ...(overrides ?? {}),
    kind,
  };
  const snapped = snapBlockToLotAndGrid(
    draft,
    x,
    z,
    floor.width,
    floor.depth,
    disableSnap ? 0 : STRUCTURE_GRID_SNAP_STEP,
  );
  const block: FloorDecorativeBlock2D = {
    ...draft,
    x: snapped.x,
    z: snapped.z,
  };
  return {
    nextFloor: {
      ...floor,
      blocks: [...(floor.blocks ?? []), block],
    },
    block,
  };
}

/** Snaps (when step > 0) and clamps a room label position inside floor bounds. */
export function snapLabelPosition(
  rawX: number,
  rawZ: number,
  floorWidth: number,
  floorDepth: number,
  step = STRUCTURE_GRID_SNAP_STEP,
): { x: number; z: number } {
  const hw = floorWidth / 2;
  const hd = floorDepth / 2;
  const qx =
    step > 0 ? Math.round(rawX / step) * step : Number(rawX.toFixed(3));
  const qz =
    step > 0 ? Math.round(rawZ / step) * step : Number(rawZ.toFixed(3));
  return {
    x: Math.max(-hw, Math.min(hw, qx)),
    z: Math.max(-hd, Math.min(hd, qz)),
  };
}

/** Finds the closest 2D placed object within `maxRadius` meters of `(rawX, rawZ)`. */
export function findNearestObject2D(
  objects: PlacedFloorplanObject[],
  rawX: number,
  rawZ: number,
  maxRadius = 0.65,
): PlacedFloorplanObject | null {
  let nearest: PlacedFloorplanObject | null = null;
  let bestDist = maxRadius;
  for (const obj of objects) {
    const dist = Math.hypot(rawX - obj.x, rawZ - obj.z);
    if (dist <= bestDist) {
      bestDist = dist;
      nearest = obj;
    }
  }
  return nearest;
}

export function appendLabelToFloor(
  floor: FloorPlanData,
  rawX: number,
  rawZ: number,
  defaultPrefix = "Area",
  disableSnap = false,
): { nextFloor: FloorPlanData; label: FloorRoomLabel2D } {
  const { x: sx, z: sz } = snapLabelPosition(
    rawX,
    rawZ,
    floor.width,
    floor.depth,
    disableSnap ? 0 : STRUCTURE_GRID_SNAP_STEP,
  );
  const label: FloorRoomLabel2D = {
    id: `lbl-${crypto.randomUUID().slice(0, 8)}`,
    text: `${defaultPrefix} ${(floor.labels?.length ?? 0) + 1}`,
    x: sx,
    z: sz,
  };
  return {
    nextFloor: {
      ...floor,
      labels: [...(floor.labels ?? []), label],
    },
    label,
  };
}

export function getLabelIndicatorTransform(
  label: FloorRoomLabel2D,
  elevationY: number,
): {
  x: number;
  y: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  showArrow: boolean;
} {
  return {
    x: label.x,
    y: elevationY + 0.025,
    z: label.z,
    rotY: 0,
    w: 1,
    d: 1,
    showArrow: false,
  };
}

export function getBlockIndicatorTransform(
  block: FloorDecorativeBlock2D,
  elevationY: number,
): {
  x: number;
  y: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  showArrow: boolean;
} {
  return {
    x: block.x,
    y: elevationY + 0.025,
    z: block.z,
    rotY: block.rotationY,
    w: block.width + 0.16,
    d: block.depth + 0.16,
    showArrow: false,
  };
}

/** Computes full-wall and T-junction sub-span midpoints along a wall segment. */
function getWallMidpointCandidates(
  seg: FloorPlanData["segments"][number],
  segments: FloorPlanData["segments"],
  len: number,
): number[] {
  const dx = seg.x2 - seg.x1;
  const dz = seg.z2 - seg.z1;
  const lenSq = dx * dx + dz * dz;
  const midpoints = [len / 2];
  if (lenSq < 0.01) return midpoints;

  const splits: number[] = [];
  for (const other of segments) {
    if (
      other.id === seg.id ||
      (other.kind !== "wall" && other.kind !== "glass-wall")
    ) {
      continue;
    }
    for (const [ox, oz] of [
      [other.x1, other.z1],
      [other.x2, other.z2],
    ]) {
      const rx = ox - seg.x1;
      const rz = oz - seg.z1;
      const proj = ((rx * dx + rz * dz) / lenSq) * len;
      if (proj <= 0.2 || proj >= len - 0.2) continue;
      const px = seg.x1 + (proj / len) * dx;
      const pz = seg.z1 + (proj / len) * dz;
      if (Math.hypot(ox - px, oz - pz) < 0.15) {
        splits.push(proj);
      }
    }
  }

  if (splits.length > 0) {
    splits.sort((a, b) => a - b);
    const bounds = [0, ...splits, len];
    for (let i = 0; i < bounds.length - 1; i++) {
      if (bounds[i + 1] - bounds[i] >= 0.5) {
        midpoints.push((bounds[i] + bounds[i + 1]) / 2);
      }
    }
  }
  return midpoints;
}

function snapPointToWallSegment(
  seg: FloorPlanData["segments"][number],
  rawX: number,
  rawZ: number,
  segments: FloorPlanData["segments"],
  options?: WallSnapOptions,
): (WallSnapMatch & { dist: number }) | null {
  if (seg.kind !== "wall" && seg.kind !== "glass-wall") return null;
  const dx = seg.x2 - seg.x1;
  const dz = seg.z2 - seg.z1;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 0.01) return null;

  const len = Math.sqrt(lenSq);
  const rawRatio = ((rawX - seg.x1) * dx + (rawZ - seg.z1) * dz) / lenSq;
  const rawDist = Math.max(0, Math.min(len, rawRatio * len));

  const openingWidth = options?.openingWidth;
  const hasWidthBounds =
    openingWidth !== undefined && openingWidth > 0 && len >= openingWidth + 0.3;
  const margin = hasWidthBounds
    ? openingWidth / 2 + 0.15
    : Math.min(len / 2, Math.max(0.1 * len, 0.05));
  const minCenter = Math.min(len / 2, margin);
  const maxCenter = Math.max(len / 2, len - margin);
  const clampDist = (d: number) => Math.max(minCenter, Math.min(maxCenter, d));

  let snappedDist = clampDist(rawDist);
  if (!options?.disableSnap) {
    const step = STRUCTURE_GRID_SNAP_STEP;
    const candidates = [
      Math.floor(rawDist / step) * step,
      Math.ceil(rawDist / step) * step,
      ...getWallMidpointCandidates(seg, segments, len),
    ];
    if (openingWidth && openingWidth > 0) {
      const halfW = openingWidth / 2;
      if (
        Math.abs((halfW * 2) % 1) > 0.01 &&
        Math.abs((halfW * 4) % 1) < 0.01
      ) {
        candidates.push(
          Math.floor((rawDist - halfW) / step) * step + halfW,
          Math.ceil((rawDist - halfW) / step) * step + halfW,
        );
      }
    }

    let bestErr = Infinity;
    for (const rawCand of candidates) {
      const cand = clampDist(rawCand);
      const err = Math.abs(cand - rawDist);
      if (err < bestErr) {
        bestErr = err;
        snappedDist = cand;
      }
    }
  }

  // Compute snap coordinates using the exact quantized offsetRatio stored on the opening
  const offsetRatio = Number((snappedDist / len).toFixed(4));
  const px = seg.x1 + dx * offsetRatio;
  const pz = seg.z1 + dz * offsetRatio;
  return {
    segId: seg.id,
    x: px,
    z: pz,
    rotY: -Math.atan2(dz, dx),
    angleDeg: (Math.atan2(dz, dx) * 180) / Math.PI,
    offsetRatio,
    dist: Math.hypot(rawX - px, rawZ - pz),
  };
}

export function resolveWallSnap(
  floor: FloorPlanData,
  rawX: number,
  rawZ: number,
  maxDist = 0.6,
  preferredSegId?: string,
  options?: WallSnapOptions,
): WallSnapMatch | null {
  if (preferredSegId) {
    const preferred = floor.segments.find((s) => s.id === preferredSegId);
    if (preferred) {
      const snapped = snapPointToWallSegment(
        preferred,
        rawX,
        rawZ,
        floor.segments,
        options,
      );
      if (snapped && snapped.dist < maxDist) {
        return {
          segId: snapped.segId,
          x: snapped.x,
          z: snapped.z,
          rotY: snapped.rotY,
          angleDeg: snapped.angleDeg,
          offsetRatio: snapped.offsetRatio,
        };
      }
    }
  }

  let best: WallSnapMatch | null = null;
  let bestDist = maxDist;

  for (const seg of floor.segments) {
    const snapped = snapPointToWallSegment(
      seg,
      rawX,
      rawZ,
      floor.segments,
      options,
    );
    if (snapped && snapped.dist < bestDist) {
      bestDist = snapped.dist;
      best = {
        segId: snapped.segId,
        x: snapped.x,
        z: snapped.z,
        rotY: snapped.rotY,
        angleDeg: snapped.angleDeg,
        offsetRatio: snapped.offsetRatio,
      };
    }
  }
  return best;
}

export function appendSegmentToFloor(
  floor: FloorPlanData,
  kind: StructureSegmentKind,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
): FloorPlanData {
  return {
    ...floor,
    segments: [
      ...floor.segments,
      {
        id: `${kind}-${crypto.randomUUID().slice(0, 8)}`,
        kind,
        x1,
        z1,
        x2,
        z2,
      },
    ],
  };
}

export function appendWallPolygonToFloor(
  floor: FloorPlanData,
  points: FloorplanPoint2D[],
): FloorPlanData {
  if (points.length < 3) return floor;
  const prefix = `wall-${crypto.randomUUID().slice(0, 8)}`;
  const nextSegments: FloorStructureSegment2D[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    if (Math.hypot(b.x - a.x, b.z - a.z) < 0.25) continue;
    nextSegments.push({
      id: `${prefix}-${i}`,
      kind: "wall",
      x1: a.x,
      z1: a.z,
      x2: b.x,
      z2: b.z,
    });
  }
  if (nextSegments.length === 0) return floor;
  return {
    ...floor,
    segments: [...floor.segments, ...nextSegments],
  };
}

export function appendOpeningToFloor(
  floor: FloorPlanData,
  kind: WallOpeningKind,
  segId: string,
  offsetRatio: number,
  customWidth?: number,
): FloorPlanData {
  const width =
    customWidth ??
    (kind === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH);
  return {
    ...floor,
    segments: floor.segments.map((seg) =>
      seg.id === segId
        ? {
            ...seg,
            openings: [
              ...(seg.openings ?? []),
              {
                id: `${kind}-${crypto.randomUUID().slice(0, 8)}`,
                kind,
                offsetRatio,
                width,
              },
            ],
          }
        : seg,
    ),
  };
}

export function appendStairToFloor(
  floor: FloorPlanData,
  shape: FloorStairShape,
  x: number,
  z: number,
  disableSnap = false,
  stairTemplate?: EyedropperStairTemplate | null,
): { nextFloor: FloorPlanData; stair: FloorStair2D } {
  const stair =
    stairTemplate && stairTemplate.shape === shape
      ? createStairFromTemplate(
          stairTemplate,
          x,
          z,
          floor.elevationY,
          disableSnap,
        )
      : createDefaultStair(
          shape,
          x,
          z,
          floor.elevationY,
          floor.elevationY + 3.0,
          disableSnap,
        );
  return {
    stair,
    nextFloor: {
      ...floor,
      stairs: [...(floor.stairs ?? []), stair],
    },
  };
}

export function findStructureAtPoint(
  floor: FloorPlanData,
  rawX: number,
  rawZ: number,
): SelectedStructureItem | null {
  // 1. Wall openings (door / window)
  let bestOp: { segId: string; opId: string; dist: number } | null = null;
  for (const seg of floor.segments) {
    for (const op of seg.openings ?? []) {
      const ox = seg.x1 + op.offsetRatio * (seg.x2 - seg.x1);
      const oz = seg.z1 + op.offsetRatio * (seg.z2 - seg.z1);
      const d = Math.hypot(rawX - ox, rawZ - oz);
      if (d <= 0.85 && (!bestOp || d < bestOp.dist)) {
        bestOp = { segId: seg.id, opId: op.id, dist: d };
      }
    }
  }
  if (bestOp) {
    return { kind: "opening", id: bestOp.opId, parentId: bestOp.segId };
  }

  // 2. Stairs
  for (const st of floor.stairs ?? []) {
    const pts = st.points ?? [
      { x: st.x1, z: st.z1 },
      { x: st.x2, z: st.z2 },
    ];
    const xs = pts.map((p) => p.x);
    const zs = pts.map((p) => p.z);
    const pad = 0.7;
    if (
      rawX >= Math.min(...xs) - pad &&
      rawX <= Math.max(...xs) + pad &&
      rawZ >= Math.min(...zs) - pad &&
      rawZ <= Math.max(...zs) + pad
    ) {
      return { kind: "stair", id: st.id };
    }
  }

  // 2b. Decorative blocks
  for (const blk of floor.blocks ?? []) {
    const dx = rawX - blk.x;
    const dz = rawZ - blk.z;
    const c = Math.cos(blk.rotationY);
    const s = Math.sin(blk.rotationY);
    const lx = dx * c - dz * s;
    const lz = dx * s + dz * c;
    if (
      Math.abs(lx) <= blk.width / 2 + 0.2 &&
      Math.abs(lz) <= blk.depth / 2 + 0.2
    ) {
      return { kind: "block", id: blk.id };
    }
  }

  // 2c. Room / Area labels
  for (const lbl of floor.labels ?? []) {
    const halfW = Math.max(0.7, Math.min(2.2, lbl.text.length * 0.14 + 0.3));
    if (Math.abs(rawX - lbl.x) <= halfW && Math.abs(rawZ - lbl.z) <= 0.55) {
      return { kind: "label", id: lbl.id };
    }
  }

  // 3. Walls & Fences
  let bestSeg: { id: string; dist: number } | null = null;
  for (const seg of floor.segments) {
    const dx = seg.x2 - seg.x1;
    const dz = seg.z2 - seg.z1;
    const lenSq = dx * dx + dz * dz;
    if (lenSq < 0.01) continue;
    const t = Math.max(
      0,
      Math.min(1, ((rawX - seg.x1) * dx + (rawZ - seg.z1) * dz) / lenSq),
    );
    const px = seg.x1 + dx * t;
    const pz = seg.z1 + dz * t;
    const d = Math.hypot(rawX - px, rawZ - pz);
    if (d <= 0.45 && (!bestSeg || d < bestSeg.dist)) {
      bestSeg = { id: seg.id, dist: d };
    }
  }
  if (bestSeg) {
    return { kind: "segment", id: bestSeg.id };
  }

  return null;
}

export function getSegmentIndicatorTransform(
  seg: FloorStructureSegment2D,
  elevationY: number,
): {
  x: number;
  y: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  showArrow: boolean;
} {
  const dx = seg.x2 - seg.x1;
  const dz = seg.z2 - seg.z1;
  const w = Math.max(0.4, Math.hypot(dx, dz));
  const thick =
    seg.kind === "fence" ? STANDARD_FENCE_THICKNESS : STANDARD_WALL_THICKNESS;
  return {
    x: (seg.x1 + seg.x2) / 2,
    y: elevationY + 0.025,
    z: (seg.z1 + seg.z2) / 2,
    rotY: -Math.atan2(dz, dx),
    w,
    d: thick + 0.24,
    showArrow: false,
  };
}

export function getOpeningIndicatorTransform(
  seg: FloorStructureSegment2D,
  op: WallOpening2D,
  elevationY: number,
): {
  x: number;
  y: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  showArrow: boolean;
} {
  const dx = seg.x2 - seg.x1;
  const dz = seg.z2 - seg.z1;
  return {
    x: seg.x1 + dx * op.offsetRatio,
    y: elevationY + 0.025,
    z: seg.z1 + dz * op.offsetRatio,
    rotY: -Math.atan2(dz, dx),
    w:
      op.width ??
      (op.kind === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH),
    d: STANDARD_WALL_THICKNESS + 0.16,
    showArrow: false,
  };
}

export function deleteStructureFromFloor(
  floor: FloorPlanData,
  item: SelectedStructureItem,
): FloorPlanData {
  if (item.kind === "segment") {
    return {
      ...floor,
      segments: floor.segments.filter((s) => s.id !== item.id),
    };
  }
  if (item.kind === "stair") {
    return {
      ...floor,
      stairs: (floor.stairs ?? []).filter((st) => st.id !== item.id),
    };
  }
  if (item.kind === "block") {
    return {
      ...floor,
      blocks: (floor.blocks ?? []).filter((b) => b.id !== item.id),
    };
  }
  if (item.kind === "label") {
    return {
      ...floor,
      labels: (floor.labels ?? []).filter((l) => l.id !== item.id),
    };
  }
  return {
    ...floor,
    segments: floor.segments.map((s) =>
      s.id === item.parentId
        ? {
            ...s,
            openings: (s.openings ?? []).filter((op) => op.id !== item.id),
          }
        : s,
    ),
  };
}

export function isTextEditingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  const tag = target.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") {
    const inputType = (target as HTMLInputElement).type;
    return !["radio", "checkbox", "button", "submit", "reset"].includes(
      inputType,
    );
  }
  return false;
}

export function moveOpeningOnFloor(
  floor: FloorPlanData,
  oldSegId: string,
  openingId: string,
  targetSegId: string,
  offsetRatio: number,
): FloorPlanData {
  let targetOp: WallOpening2D | null = null;
  for (const s of floor.segments) {
    if (s.id === oldSegId) {
      targetOp = (s.openings ?? []).find((o) => o.id === openingId) ?? null;
    }
  }
  if (!targetOp) return floor;

  const updatedOp: WallOpening2D = { ...targetOp, offsetRatio };
  if (oldSegId === targetSegId) {
    return {
      ...floor,
      segments: floor.segments.map((s) =>
        s.id === oldSegId
          ? {
              ...s,
              openings: (s.openings ?? []).map((o) =>
                o.id === openingId ? updatedOp : o,
              ),
            }
          : s,
      ),
    };
  }

  return {
    ...floor,
    segments: floor.segments.map((s) => {
      if (s.id === oldSegId) {
        return {
          ...s,
          openings: (s.openings ?? []).filter((o) => o.id !== openingId),
        };
      }
      if (s.id === targetSegId) {
        return {
          ...s,
          openings: [...(s.openings ?? []), updatedOp],
        };
      }
      return s;
    }),
  };
}
