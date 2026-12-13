// src/design-system/components/floorplan/utils/floorplan-structure-actions.utils.ts

import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  STANDARD_FENCE_THICKNESS,
  STANDARD_WALL_THICKNESS,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorPlanData,
  FloorStair2D,
  FloorStairShape,
  FloorStructureSegment2D,
  Floorplan2DTool,
  SelectedStructureItem,
  StructureSegmentKind,
  WallOpening2D,
  WallOpeningKind,
  WallSnapMatch,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { createDefaultStair } from "@/design-system/components/floorplan/utils/floorplan-stair-3d.utils";

export function toolToStairShape(
  tool: Floorplan2DTool,
): FloorStairShape | null {
  if (tool === "stair") return "straight";
  if (tool === "stair-l") return "l-shape";
  if (tool === "stair-u") return "u-shape";
  return null;
}

function snapPointToWallSegment(
  seg: FloorPlanData["segments"][number],
  rawX: number,
  rawZ: number,
): (WallSnapMatch & { dist: number }) | null {
  if (seg.kind !== "wall") return null;
  const dx = seg.x2 - seg.x1;
  const dz = seg.z2 - seg.z1;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 0.01) return null;

  const clampedRatio = Math.max(
    0.1,
    Math.min(0.9, ((rawX - seg.x1) * dx + (rawZ - seg.z1) * dz) / lenSq),
  );
  // Compute snap coordinates using the exact quantized offsetRatio stored on the opening
  const offsetRatio = Number(clampedRatio.toFixed(3));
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
): WallSnapMatch | null {
  if (preferredSegId) {
    const preferred = floor.segments.find((s) => s.id === preferredSegId);
    if (preferred) {
      const snapped = snapPointToWallSegment(preferred, rawX, rawZ);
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
    const snapped = snapPointToWallSegment(seg, rawX, rawZ);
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

export function appendWallBoxToFloor(
  floor: FloorPlanData,
  centerX: number,
  centerZ: number,
  width: number,
  depth: number,
): FloorPlanData {
  const w = Math.max(1, width);
  const d = Math.max(1, depth);
  return {
    ...floor,
    wallBoxes: [
      ...(floor.wallBoxes ?? []),
      {
        id: `wall-box-${crypto.randomUUID().slice(0, 8)}`,
        x: centerX,
        z: centerZ,
        width: w,
        depth: d,
      },
    ],
  };
}

export function appendOpeningToFloor(
  floor: FloorPlanData,
  kind: WallOpeningKind,
  segId: string,
  offsetRatio: number,
): FloorPlanData {
  const width = kind === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH;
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
): { nextFloor: FloorPlanData; stair: FloorStair2D } {
  const stair = createDefaultStair(
    shape,
    x,
    z,
    floor.elevationY,
    floor.elevationY + 3.0,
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

  for (const box of floor.wallBoxes ?? []) {
    const hw = box.width / 2;
    const hd = box.depth / 2;
    const dx = Math.abs(rawX - box.x);
    const dz = Math.abs(rawZ - box.z);
    const nearHoriz = dx <= hw + 0.45 && Math.abs(dz - hd) <= 0.45;
    const nearVert = dz <= hd + 0.45 && Math.abs(dx - hw) <= 0.45;
    if (nearHoriz || nearVert) {
      return { kind: "wall-box", id: box.id };
    }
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
    w: op.kind === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH,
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
  if (item.kind === "wall-box") {
    return {
      ...floor,
      wallBoxes: (floor.wallBoxes ?? []).filter((b) => b.id !== item.id),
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

