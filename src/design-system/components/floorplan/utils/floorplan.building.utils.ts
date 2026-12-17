// src/design-system/components/floorplan/utils/floorplan-building.utils.ts

import type {
  DecorativeBlockKind,
  FloorPlanData,
  FloorStairShape,
  FloorplanBuildingBounds,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { getEffectiveFloorPolygons } from "@/design-system/components/floorplan/utils/floorplan.polygon.utils";

const LEGACY_STAIR_SHAPES: Record<string, FloorStairShape> = {
  straight: "stair",
  "l-shape": "stair-l",
  "u-shape": "stair-u",
};

const LEGACY_BLOCK_KINDS: Record<string, DecorativeBlockKind> = {
  cube: "block-cube",
  ramp: "block-ramp",
  cylinder: "block-cylinder",
  prism: "block-prism",
};

/**
 * Normalizes legacy stair shapes ("straight" | "l-shape" | "u-shape") and
 * decorative block kinds ("cube" | "ramp" | "cylinder" | "prism") into their
 * unified STRUCTURE_SSOT_REGISTRY keys.
 */
export function normalizeFloorPlanData(floor: FloorPlanData): FloorPlanData {
  let changed = false;
  const stairs = floor.stairs?.map((st) => {
    const mapped = st.shape ? LEGACY_STAIR_SHAPES[st.shape] : undefined;
    if (!mapped) return st;
    changed = true;
    return { ...st, shape: mapped };
  });
  const blocks = floor.blocks?.map((blk) => {
    const mapped = LEGACY_BLOCK_KINDS[blk.kind];
    if (!mapped) return blk;
    changed = true;
    return { ...blk, kind: mapped };
  });
  if (!changed) return floor;
  return {
    ...floor,
    ...(stairs ? { stairs } : {}),
    ...(blocks ? { blocks } : {}),
  };
}

export function normalizeFloorsData(floors: FloorPlanData[]): FloorPlanData[] {
  let changed = false;
  const next = floors.map((fl) => {
    const norm = normalizeFloorPlanData(fl);
    if (norm !== fl) changed = true;
    return norm;
  });
  return changed ? next : floors;
}

export function computeBuildingBounds(
  floors: FloorPlanData[],
  objects: PlacedFloorplanObject[],
): FloorplanBuildingBounds | null {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  const include = (x: number, z: number) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  };

  for (const fl of floors) {
    for (const poly of getEffectiveFloorPolygons(fl)) {
      for (const p of poly.points) {
        include(p.x, p.z);
      }
    }
    for (const seg of fl.segments) {
      include(seg.x1, seg.z1);
      include(seg.x2, seg.z2);
    }
    for (const st of fl.stairs ?? []) {
      include(st.x1, st.z1);
      include(st.x2, st.z2);
      for (const p of st.points ?? []) {
        include(p.x, p.z);
      }
    }
    for (const blk of fl.blocks ?? []) {
      const cos = Math.abs(Math.cos(blk.rotationY));
      const sin = Math.abs(Math.sin(blk.rotationY));
      const halfX = (blk.width * cos + blk.depth * sin) / 2;
      const halfZ = (blk.width * sin + blk.depth * cos) / 2;
      include(blk.x - halfX, blk.z - halfZ);
      include(blk.x + halfX, blk.z + halfZ);
    }
    for (const lbl of fl.labels ?? []) {
      include(lbl.x, lbl.z);
    }
  }

  for (const obj of objects) {
    include(obj.x, obj.z);
  }

  if (!Number.isFinite(minX) || !Number.isFinite(minZ)) {
    return null;
  }

  const width = Math.max(0.5, maxX - minX);
  const depth = Math.max(0.5, maxZ - minZ);
  return {
    minX,
    maxX,
    minZ,
    maxZ,
    cx: (minX + maxX) / 2,
    cz: (minZ + maxZ) / 2,
    width,
    depth,
  };
}

export function clampBuildingDelta(
  bounds: FloorplanBuildingBounds,
  lotWidth: number,
  lotDepth: number,
  rawDx: number,
  rawDz: number,
  snapStep = 0.5,
): { dx: number; dz: number } {
  const hw = lotWidth / 2;
  const hd = lotDepth / 2;
  const minDx = -hw - bounds.minX;
  const maxDx = hw - bounds.maxX;
  const minDz = -hd - bounds.minZ;
  const maxDz = hd - bounds.maxZ;

  const snappedDx =
    snapStep > 0 ? Math.round(rawDx / snapStep) * snapStep : rawDx;
  const snappedDz =
    snapStep > 0 ? Math.round(rawDz / snapStep) * snapStep : rawDz;

  const dx = minDx <= maxDx ? Math.max(minDx, Math.min(maxDx, snappedDx)) : 0;
  const dz = minDz <= maxDz ? Math.max(minDz, Math.min(maxDz, snappedDz)) : 0;

  return {
    dx: Math.round(dx * 1000) / 1000,
    dz: Math.round(dz * 1000) / 1000,
  };
}

export function translateBuilding(
  floors: FloorPlanData[],
  objects: PlacedFloorplanObject[],
  dx: number,
  dz: number,
): { floors: FloorPlanData[]; objects: PlacedFloorplanObject[] } {
  const r = (v: number) => Math.round(v * 1000) / 1000;
  const nextFloors: FloorPlanData[] = floors.map((fl) => ({
    ...fl,
    floorPolygons: fl.floorPolygons?.map((poly) => ({
      ...poly,
      points: poly.points.map((p) => ({ x: r(p.x + dx), z: r(p.z + dz) })),
      ...(poly.holes
        ? {
            holes: poly.holes.map((hole) =>
              hole.map((p) => ({ x: r(p.x + dx), z: r(p.z + dz) })),
            ),
          }
        : {}),
    })),
    segments: fl.segments.map((seg) => ({
      ...seg,
      x1: r(seg.x1 + dx),
      z1: r(seg.z1 + dz),
      x2: r(seg.x2 + dx),
      z2: r(seg.z2 + dz),
    })),
    stairs: fl.stairs?.map((st) => ({
      ...st,
      x1: r(st.x1 + dx),
      z1: r(st.z1 + dz),
      x2: r(st.x2 + dx),
      z2: r(st.z2 + dz),
      ...(st.points
        ? {
            points: st.points.map((p) => ({
              x: r(p.x + dx),
              z: r(p.z + dz),
            })),
          }
        : {}),
    })),
    blocks: fl.blocks?.map((blk) => ({
      ...blk,
      x: r(blk.x + dx),
      z: r(blk.z + dz),
    })),
    labels: fl.labels?.map((lbl) => ({
      ...lbl,
      x: r(lbl.x + dx),
      z: r(lbl.z + dz),
    })),
    zones: fl.zones?.map((z) => ({
      ...z,
      x: r(z.x + dx),
      z: r(z.z + dz),
    })),
  }));

  const nextObjects: PlacedFloorplanObject[] = objects.map((obj) => ({
    ...obj,
    x: r(obj.x + dx),
    z: r(obj.z + dz),
  }));

  return { floors: nextFloors, objects: nextObjects };
}
