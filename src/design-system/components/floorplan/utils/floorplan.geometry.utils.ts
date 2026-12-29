// src/design-system/components/floorplan/utils/floorplan-geometry.utils.ts

import {
  ALIGNMENT_SNAP_THRESHOLD,
  CLUSTER_RADIUS_2D,
  DEFAULT_GRID_SNAP_STEP,
  ENDPOINT_MAGNET_RADIUS,
  FACE_AXIS_ROTATION_OFFSET,
  HYBRID_WALL_SNAP_RADIUS,
  STAIR_SIDE_WALL_THICKNESS,
  STANDARD_CEILING_MOUNT_HEIGHT,
  STANDARD_WALL_MOUNT_HEIGHT,
  STANDARD_WALL_THICKNESS,
  WALL_SNAP_RADIUS,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  AlignmentGuide2D,
  FloorPlanData,
  FloorStair2D,
  FloorStructureSegment2D,
  Floorplan2DCluster,
  FloorplanObjectTemplate,
  PlacedFloorplanObject,
  SnapSurfaceResult,
  WallExtrusionMetrics,
  WallOpening2D,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { getStairIndicatorTransform } from "@/design-system/components/floorplan/utils/floorplan.stair-3d.utils";

/**
 * Computes length, center XZ, and Y-axis rotation for a 2D segment.
 */
export function computeWallExtrusionMetrics(
  seg: Pick<FloorStructureSegment2D, "x1" | "z1" | "x2" | "z2">,
): WallExtrusionMetrics {
  const dx = seg.x2 - seg.x1;
  const dz = seg.z2 - seg.z1;
  const length = Math.hypot(dx, dz);
  return {
    length,
    centerX: (seg.x1 + seg.x2) / 2,
    centerZ: (seg.z1 + seg.z2) / 2,
    angleY: -Math.atan2(dz, dx),
    dx,
    dz,
  };
}

export function snapValue(val: number, step: number): number {
  if (step <= 0) return Number(val.toFixed(2));
  return Number((Math.round(val / step) * step).toFixed(2));
}

export function snapPointToGrid(
  x: number,
  z: number,
  step = DEFAULT_GRID_SNAP_STEP,
): { x: number; z: number } {
  return {
    x: snapValue(x, step),
    z: snapValue(z, step),
  };
}

export function findNearestEndpoint(
  x: number,
  z: number,
  segments: FloorStructureSegment2D[],
  stairs: FloorStair2D[] = [],
  radius = ENDPOINT_MAGNET_RADIUS,
): { x: number; z: number } | null {
  let best: { x: number; z: number } | null = null;
  let bestDist = radius;

  const check = (px: number, pz: number) => {
    const d = Math.hypot(px - x, pz - z);
    if (d < bestDist) {
      bestDist = d;
      best = { x: px, z: pz };
    }
  };

  for (const s of segments) {
    check(s.x1, s.z1);
    check(s.x2, s.z2);
  }
  for (const st of stairs) {
    check(st.x1, st.z1);
    check(st.x2, st.z2);
  }
  return best;
}

export function projectPointOnSegment(
  px: number,
  pz: number,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
): {
  x: number;
  z: number;
  t: number;
  distance: number;
  length: number;
  normalX: number;
  normalZ: number;
  side: 1 | -1;
} {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  if (length < 0.0001) {
    return {
      x: x1,
      z: z1,
      t: 0,
      distance: Math.hypot(px - x1, pz - z1),
      length: 0,
      normalX: 0,
      normalZ: 1,
      side: 1,
    };
  }

  const rawT = ((px - x1) * dx + (pz - z1) * dz) / (length * length);
  const t = Math.max(0, Math.min(1, rawT));
  const projX = x1 + t * dx;
  const projZ = z1 + t * dz;

  // Unit normal perpendicular to segment
  const nx = -dz / length;
  const nz = dx / length;
  const cross = (px - projX) * nx + (pz - projZ) * nz;
  const side: 1 | -1 = cross >= 0 ? 1 : -1;

  return {
    x: projX,
    z: projZ,
    t,
    distance: Math.hypot(px - projX, pz - projZ),
    length,
    normalX: nx * side,
    normalZ: nz * side,
    side,
  };
}

/**
 * Checks whether an opening (door/window) of `width` at `offsetRatio` fits cleanly
 * on a wall segment without overlapping existing openings.
 */
export function validateOpeningPlacement(
  segment: FloorStructureSegment2D,
  offsetRatio: number,
  width: number,
  excludeOpeningId?: string,
): { valid: boolean; clampedRatio: number } {
  if (segment.kind !== "wall" && segment.kind !== "glass-wall") {
    return { valid: false, clampedRatio: offsetRatio };
  }
  const { length } = computeWallExtrusionMetrics(segment);
  if (length < width + 0.3) return { valid: false, clampedRatio: offsetRatio };

  const halfRatio = (width / 2 + 0.15) / length;
  const clampedRatio = Math.max(
    halfRatio,
    Math.min(1 - halfRatio, offsetRatio),
  );
  const newStart = clampedRatio * length - width / 2;
  const newEnd = clampedRatio * length + width / 2;

  for (const existing of segment.openings ?? []) {
    if (excludeOpeningId && existing.id === excludeOpeningId) continue;
    const exCenter = existing.offsetRatio * length;
    const exStart = exCenter - existing.width / 2 - 0.1;
    const exEnd = exCenter + existing.width / 2 + 0.1;
    if (newStart < exEnd && newEnd > exStart) {
      return { valid: false, clampedRatio };
    }
  }

  return { valid: true, clampedRatio };
}

export function clampObjectToFloor(
  x: number,
  z: number,
  floor: Pick<FloorPlanData, "width" | "depth">,
  margin = 0.25,
): { x: number; z: number } {
  const halfW = Math.max(0.5, floor.width / 2 - margin);
  const halfD = Math.max(0.5, floor.depth / 2 - margin);
  return {
    x: Number(Math.max(-halfW, Math.min(halfW, x)).toFixed(2)),
    z: Number(Math.max(-halfD, Math.min(halfD, z)).toFixed(2)),
  };
}

export function isInsideFloorBounds(
  x: number,
  z: number,
  floor: Pick<FloorPlanData, "width" | "depth">,
): boolean {
  return Math.abs(x) <= floor.width / 2 && Math.abs(z) <= floor.depth / 2;
}

/**
 * Returns stairs from other floors that intersect this floor's elevation,
 * meaning this floor's slab must have a stairwell cutout hole.
 */
export function getStairwellHolesForFloor(
  floor: FloorPlanData,
  allFloors: FloorPlanData[],
): FloorStair2D[] {
  const holes: FloorStair2D[] = [];
  for (const other of allFloors) {
    if (other.id === floor.id) continue;
    for (const st of other.stairs ?? []) {
      const minY = Math.min(st.elevationStart, st.elevationEnd);
      const maxY = Math.max(st.elevationStart, st.elevationEnd);
      if (minY < floor.elevationY - 0.05 && maxY >= floor.elevationY - 0.05) {
        holes.push(st);
      }
    }
  }
  return holes;
}

/**
 * Checks whether (x, z) falls inside a stair's 2D footprint.
 */
export function isPointInsideStairFootprint(
  x: number,
  z: number,
  stair: FloorStair2D,
  margin = 0.05,
): boolean {
  if (stair.shape === "stair-u") {
    const ind = getStairIndicatorTransform(stair);
    const fx = Math.sin(ind.rotY);
    const fz = Math.cos(ind.rotY);
    const rx = Math.cos(ind.rotY);
    const rz = -Math.sin(ind.rotY);
    const dx = x - ind.cx;
    const dz = z - ind.cz;
    const localR = Math.abs(dx * rx + dz * rz);
    const localF = Math.abs(dx * fx + dz * fz);
    return localR <= ind.w / 2 + margin && localF <= ind.d / 2 + margin;
  }

  const dx = stair.x2 - stair.x1;
  const dz = stair.z2 - stair.z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.01) return false;

  const ux = dx / len;
  const uz = dz / len;
  const rx = x - stair.x1;
  const rz = z - stair.z1;

  const along = rx * ux + rz * uz;
  const perp = Math.abs(rx * -uz + rz * ux);

  return (
    along >= -margin &&
    along <= len + margin &&
    perp <= stair.width / 2 + margin
  );
}

/**
 * Finds the nearest wall segment or stair side-wall for wall-mounted objects.
 * Windows/doors intentionally do NOT block wall mounting.
 */
function findNearestWallOrStairSurface(
  px: number,
  pz: number,
  floor: FloorPlanData,
  objectDepth: number,
  maxRadius: number,
  gridStep: number,
  mountHeight = STANDARD_WALL_MOUNT_HEIGHT,
) {
  let bestDist = maxRadius;
  let bestResult: {
    x: number;
    y: number;
    z: number;
    rotationY: number;
    attachedTo: {
      kind: "wall" | "stair";
      id: string;
      offsetRatio: number;
      side: 1 | -1;
    };
  } | null = null;

  for (const seg of floor.segments) {
    if (seg.kind !== "wall" && seg.kind !== "glass-wall") continue;
    const proj = projectPointOnSegment(px, pz, seg.x1, seg.z1, seg.x2, seg.z2);
    if (proj.length < 0.2 || proj.distance > bestDist) continue;

    // Snap along wall in grid steps while staying within segment ends
    const along = snapValue(proj.t * proj.length, gridStep);
    const clampedAlong = Math.max(0.2, Math.min(proj.length - 0.2, along));
    const ratio = clampedAlong / proj.length;
    const ax = seg.x1 + ratio * (seg.x2 - seg.x1);
    const az = seg.z1 + ratio * (seg.z2 - seg.z1);

    const surfaceOffset = STANDARD_WALL_THICKNESS / 2 + objectDepth / 2;
    bestDist = proj.distance;
    bestResult = {
      x: Number((ax + proj.normalX * surfaceOffset).toFixed(2)),
      y: floor.elevationY + mountHeight,
      z: Number((az + proj.normalZ * surfaceOffset).toFixed(2)),
      rotationY: Math.atan2(proj.normalX, proj.normalZ),
      attachedTo: {
        kind: "wall",
        id: seg.id,
        offsetRatio: Number(ratio.toFixed(4)),
        side: proj.side,
      },
    };
  }

  for (const stair of floor.stairs ?? []) {
    const dx = stair.x2 - stair.x1;
    const dz = stair.z2 - stair.z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.2) continue;

    const nx = -dz / len;
    const nz = dx / len;
    const halfW = stair.width / 2;

    for (const sideSign of [1, -1] as const) {
      const sx1 = stair.x1 + nx * halfW * sideSign;
      const sz1 = stair.z1 + nz * halfW * sideSign;
      const sx2 = stair.x2 + nx * halfW * sideSign;
      const sz2 = stair.z2 + nz * halfW * sideSign;

      const proj = projectPointOnSegment(px, pz, sx1, sz1, sx2, sz2);
      if (proj.distance > bestDist) continue;

      const along = snapValue(proj.t * proj.length, gridStep);
      const clampedAlong = Math.max(0.2, Math.min(proj.length - 0.2, along));
      const ratio = clampedAlong / proj.length;
      const ax = sx1 + ratio * (sx2 - sx1);
      const az = sz1 + ratio * (sz2 - sz1);

      const stairY =
        stair.elevationStart +
        ratio * (stair.elevationEnd - stair.elevationStart);
      const surfaceOffset = STAIR_SIDE_WALL_THICKNESS / 2 + objectDepth / 2;

      bestDist = proj.distance;
      bestResult = {
        x: Number((ax + proj.normalX * surfaceOffset).toFixed(2)),
        y: Number((stairY + STANDARD_WALL_MOUNT_HEIGHT * 0.72).toFixed(2)),
        z: Number((az + proj.normalZ * surfaceOffset).toFixed(2)),
        rotationY: Math.atan2(proj.normalX, proj.normalZ),
        attachedTo: {
          kind: "stair",
          id: stair.id,
          offsetRatio: Number(ratio.toFixed(4)),
          side: sideSign,
        },
      };
    }
  }

  return bestResult;
}

/**
 * Resolves final 3D position, automatic face rotation, and validity for placing
 * or dragging an object on a floor.
 */
export function resolveObjectSurfacePlacement(params: {
  x: number;
  z: number;
  floor: FloorPlanData;
  template: FloorplanObjectTemplate;
  gridSnapStep?: number;
  disableSnap?: boolean;
  stairwellHoles?: FloorStair2D[];
}): SnapSurfaceResult {
  const {
    x,
    z,
    floor,
    template,
    gridSnapStep = DEFAULT_GRID_SNAP_STEP,
    disableSnap = false,
    stairwellHoles = [],
  } = params;

  const step = disableSnap ? 0 : gridSnapStep;
  const objDepth = template.defaultSize?.depth ?? 0.34;
  const faceOffset = FACE_AXIS_ROTATION_OFFSET[template.faceAxis ?? "+z"] ?? 0;

  if (template.mountSurface === "wall") {
    const wallHit = findNearestWallOrStairSurface(
      x,
      z,
      floor,
      objDepth,
      WALL_SNAP_RADIUS,
      step,
      template.mountHeight ?? STANDARD_WALL_MOUNT_HEIGHT,
    );
    if (!wallHit) {
      const clamped = clampObjectToFloor(x, z, floor);
      return {
        valid: false,
        x: clamped.x,
        y: floor.elevationY + STANDARD_WALL_MOUNT_HEIGHT,
        z: clamped.z,
        rotationY: faceOffset,
        mountMode: "wall",
      };
    }
    return {
      valid: true,
      x: wallHit.x,
      y: wallHit.y,
      z: wallHit.z,
      rotationY: wallHit.rotationY + faceOffset,
      attachedTo: wallHit.attachedTo,
      mountMode: "wall",
    };
  }

  if (template.mountSurface === "floor_or_wall") {
    const wallHit = findNearestWallOrStairSurface(
      x,
      z,
      floor,
      objDepth,
      HYBRID_WALL_SNAP_RADIUS,
      step,
      template.mountHeight ?? STANDARD_WALL_MOUNT_HEIGHT,
    );
    if (wallHit) {
      return {
        valid: true,
        x: wallHit.x,
        y: wallHit.y,
        z: wallHit.z,
        rotationY: wallHit.rotationY + faceOffset,
        attachedTo: wallHit.attachedTo,
        mountMode: "wall",
      };
    }
  }

  const snapped = snapPointToGrid(x, z, step);
  const clamped = clampObjectToFloor(snapped.x, snapped.z, floor);
  const inBounds = isInsideFloorBounds(x, z, floor);

  if (template.mountSurface === "ceiling") {
    return {
      valid: inBounds,
      x: clamped.x,
      y: floor.elevationY + STANDARD_CEILING_MOUNT_HEIGHT,
      z: clamped.z,
      rotationY: faceOffset,
      mountMode: "ceiling",
    };
  }

  const inStairwellHole = stairwellHoles.some((hole) =>
    isPointInsideStairFootprint(clamped.x, clamped.z, hole),
  );

  return {
    valid: inBounds && !inStairwellHole,
    x: clamped.x,
    y: floor.elevationY,
    z: clamped.z,
    rotationY: faceOffset,
    mountMode: "floor",
  };
}

/** Computes default mount elevation for an object given its current surface & attachment. */
function getDefaultObjectMountY(
  floor: Pick<FloorPlanData, "elevationY" | "stairs">,
  template: Pick<FloorplanObjectTemplate, "mountSurface" | "mountHeight">,
  mountMode: "floor" | "wall" | "ceiling",
  attachedTo?: PlacedFloorplanObject["attachedTo"],
): number {
  if (mountMode === "ceiling") {
    return floor.elevationY + STANDARD_CEILING_MOUNT_HEIGHT;
  }
  if (mountMode === "wall") {
    if (attachedTo?.kind === "stair") {
      const stair = (floor.stairs ?? []).find((s) => s.id === attachedTo.id);
      if (stair) {
        const stairY =
          stair.elevationStart +
          attachedTo.offsetRatio * (stair.elevationEnd - stair.elevationStart);
        return Number((stairY + STANDARD_WALL_MOUNT_HEIGHT * 0.72).toFixed(2));
      }
    }
    return (
      floor.elevationY + (template.mountHeight ?? STANDARD_WALL_MOUNT_HEIGHT)
    );
  }
  return floor.elevationY;
}

/**
 * Preserves a placed object's manually edited elevation (`y`) across moves/drags
 * while allowing unedited stair-wall or floor_or_wall transitions to track the target surface.
 */
export function resolvePreservedObjectY(
  existing: Pick<PlacedFloorplanObject, "y" | "attachedTo">,
  template: Pick<FloorplanObjectTemplate, "mountSurface" | "mountHeight">,
  floor: Pick<FloorPlanData, "elevationY" | "stairs">,
  snap: Pick<SnapSurfaceResult, "y" | "mountMode" | "attachedTo">,
): number {
  const prevMountMode: "floor" | "wall" | "ceiling" =
    template.mountSurface === "ceiling"
      ? "ceiling"
      : existing.attachedTo || template.mountSurface === "wall"
        ? "wall"
        : "floor";

  const prevDefaultY = getDefaultObjectMountY(
    floor,
    template,
    prevMountMode,
    existing.attachedTo,
  );
  const hasCustomElevation = Math.abs(existing.y - prevDefaultY) > 0.01;

  if (snap.attachedTo?.kind === "stair" && !hasCustomElevation) {
    return snap.y;
  }
  if (hasCustomElevation || prevMountMode === snap.mountMode) {
    return existing.y;
  }
  return snap.y;
}

/**
 * Preserves a placed object's manually edited rotation (`rotationY`) across moves/drags,
 * while allowing unrotated wall attachments to re-align when moved onto a different wall.
 */
export function resolvePreservedObjectRotation(
  existing: Pick<PlacedFloorplanObject, "rotationY" | "attachedTo">,
  template: Pick<FloorplanObjectTemplate, "mountSurface" | "faceAxis">,
  floor: Pick<FloorPlanData, "segments">,
  snap: Pick<SnapSurfaceResult, "rotationY" | "mountMode" | "attachedTo">,
): number {
  const currentRot = existing.rotationY ?? 0;
  if (
    snap.mountMode !== "wall" ||
    template.mountSurface === "floor" ||
    template.mountSurface === "ceiling"
  ) {
    return currentRot;
  }

  if (
    existing.attachedTo &&
    snap.attachedTo &&
    existing.attachedTo.kind === snap.attachedTo.kind &&
    existing.attachedTo.id === snap.attachedTo.id &&
    existing.attachedTo.side === snap.attachedTo.side
  ) {
    return currentRot;
  }

  const faceOffset = FACE_AXIS_ROTATION_OFFSET[template.faceAxis ?? "+z"] ?? 0;
  if (!existing.attachedTo) {
    return Math.abs(currentRot - faceOffset) > 0.01
      ? currentRot
      : snap.rotationY;
  }

  if (existing.attachedTo.kind === "wall") {
    const seg = floor.segments.find((s) => s.id === existing.attachedTo?.id);
    if (seg) {
      const dx = seg.x2 - seg.x1;
      const dz = seg.z2 - seg.z1;
      const len = Math.hypot(dx, dz) || 1;
      const nx = (-dz / len) * existing.attachedTo.side;
      const nz = (dx / len) * existing.attachedTo.side;
      const defaultRot = Math.atan2(nx, nz) + faceOffset;
      const angleDiff = Math.abs(
        Math.atan2(
          Math.sin(currentRot - defaultRot),
          Math.cos(currentRot - defaultRot),
        ),
      );
      if (angleDiff > 0.01) {
        return currentRot;
      }
    }
  }

  return snap.rotationY;
}

/**
 * Resolves a move/drag snap result while preserving user-edited object properties
 * (`y` elevation and `rotationY` orientation) across 2D and 3D interactions.
 */
export function resolvePreservedObjectMove(
  existing: Pick<PlacedFloorplanObject, "y" | "rotationY" | "attachedTo">,
  template: Pick<
    FloorplanObjectTemplate,
    "mountSurface" | "mountHeight" | "faceAxis"
  >,
  floor: Pick<FloorPlanData, "elevationY" | "segments" | "stairs">,
  snap: SnapSurfaceResult,
): SnapSurfaceResult {
  const nextY = resolvePreservedObjectY(existing, template, floor, snap);
  const nextRot = resolvePreservedObjectRotation(
    existing,
    template,
    floor,
    snap,
  );
  if (nextY === snap.y && nextRot === snap.rotationY) {
    return snap;
  }
  return {
    ...snap,
    y: nextY,
    rotationY: nextRot,
  };
}

/**
 * Aligns dragged (x, z) to nearby objects on the same floor and returns visual guides.
 */
export function computeAlignmentSnap(params: {
  x: number;
  z: number;
  floorObjects: PlacedFloorplanObject[];
  excludeObjectId?: string | null;
}): { x: number; z: number; guides: AlignmentGuide2D[] } {
  const { x, z, floorObjects, excludeObjectId } = params;
  let nextX = x;
  let nextZ = z;
  const guides: AlignmentGuide2D[] = [];

  for (const obj of floorObjects) {
    if (obj.id === excludeObjectId) continue;
    if (Math.abs(obj.x - x) <= ALIGNMENT_SNAP_THRESHOLD) {
      nextX = obj.x;
      guides.push({ axis: "x", value: obj.x });
      break;
    }
  }

  for (const obj of floorObjects) {
    if (obj.id === excludeObjectId) continue;
    if (Math.abs(obj.z - z) <= ALIGNMENT_SNAP_THRESHOLD) {
      nextZ = obj.z;
      guides.push({ axis: "z", value: obj.z });
      break;
    }
  }

  return { x: nextX, z: nextZ, guides };
}

/**
 * Groups nearby 2D objects (within `radius` on XZ) into stack clusters.
 */
export function clusterObjects2D(
  objects: PlacedFloorplanObject[],
  radius = CLUSTER_RADIUS_2D,
): Floorplan2DCluster[] {
  const clusters: Floorplan2DCluster[] = [];

  for (const obj of objects) {
    const existing = clusters.find(
      (c) => Math.hypot(c.x - obj.x, c.z - obj.z) <= radius,
    );
    if (existing) {
      existing.objects.push(obj);
    } else {
      clusters.push({
        id: obj.id,
        x: obj.x,
        z: obj.z,
        objects: [obj],
      });
    }
  }

  for (const c of clusters) {
    c.objects.sort((a, b) => a.y - b.y);
  }

  return clusters;
}

/**
 * Computes evenly spaced spiderfy coordinates around a cluster center.
 */
export function getSpiderfyOffsets(count: number, radius = 0.95) {
  return Array.from({ length: count }, (_, idx) => {
    const angle = (idx / count) * Math.PI * 2 - Math.PI / 2;
    return {
      dx: Number((Math.cos(angle) * radius).toFixed(3)),
      dz: Number((Math.sin(angle) * radius).toFixed(3)),
    };
  });
}

export function createOpening(
  kind: WallOpening2D["kind"],
  offsetRatio: number,
  width: number,
): WallOpening2D {
  return {
    id: `op-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    offsetRatio: Number(offsetRatio.toFixed(4)),
    width,
  };
}
