// src/design-system/components/floorplan/utils/floorplan-polygon.utils.ts

import type {
  FloorPlanData,
  FloorPolygon2D,
  FloorplanPoint2D,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  difference,
  featureCollection,
  polygon as turfPolygon,
} from "@turf/turf";

const MIN_POLYGON_AREA = 0.01;

const roundCoord = (v: number) => Math.round(v * 1000) / 1000;

export function computePolygonArea2D(points: FloorplanPoint2D[]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    sum += a.x * b.z - b.x * a.z;
  }
  return Math.abs(sum) / 2;
}

function toClosedGeoRing(pts: FloorplanPoint2D[]): number[][] {
  const ring = pts.map((p) => [p.x, p.z]);
  if (ring.length > 0) {
    const first = ring[0];
    const last = ring[ring.length - 1];
    if (first[0] !== last[0] || first[1] !== last[1]) {
      ring.push([first[0], first[1]]);
    }
  }
  return ring;
}

function fromGeoRing(ring: number[][]): FloorplanPoint2D[] {
  if (ring.length < 4) return [];
  const raw = ring.slice(0, -1).map(([x, z]) => ({
    x: roundCoord(x),
    z: roundCoord(z),
  }));
  const cleaned: FloorplanPoint2D[] = [];
  for (const pt of raw) {
    const prev = cleaned[cleaned.length - 1];
    if (!prev || Math.hypot(pt.x - prev.x, pt.z - prev.z) > 1e-4) {
      cleaned.push(pt);
    }
  }
  if (
    cleaned.length >= 2 &&
    Math.hypot(
      cleaned[0].x - cleaned[cleaned.length - 1].x,
      cleaned[0].z - cleaned[cleaned.length - 1].z,
    ) <= 1e-4
  ) {
    cleaned.pop();
  }
  return cleaned;
}

export function isPointInRing2D(
  x: number,
  z: number,
  ring: FloorplanPoint2D[],
): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i].x;
    const zi = ring[i].z;
    const xj = ring[j].x;
    const zj = ring[j].z;
    const intersect =
      zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi || 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isPointInFloorPolygon(
  x: number,
  z: number,
  poly: FloorPolygon2D,
): boolean {
  if (!isPointInRing2D(x, z, poly.points)) return false;
  if (poly.holes) {
    for (const hole of poly.holes) {
      if (isPointInRing2D(x, z, hole)) return false;
    }
  }
  return true;
}

export function isPointInFloorPolygons(
  x: number,
  z: number,
  polygons: FloorPolygon2D[],
): boolean {
  return polygons.some((poly) => isPointInFloorPolygon(x, z, poly));
}

/**
 * Returns the floor's explicit slab polygons.
 * Lot dimensions (`width` x `depth`) only define the buildable land grid, never a slab.
 */
export function getEffectiveFloorPolygons(
  floor: FloorPlanData,
): FloorPolygon2D[] {
  return floor.floorPolygons ?? [];
}

export function appendFloorPolygonToFloor(
  floor: FloorPlanData,
  points: FloorplanPoint2D[],
  color?: string,
): FloorPlanData {
  if (points.length < 3 || computePolygonArea2D(points) < MIN_POLYGON_AREA) {
    return floor;
  }
  const basePolygons = getEffectiveFloorPolygons(floor);
  const nextPoly: FloorPolygon2D = {
    id: `floor-${crypto.randomUUID().slice(0, 8)}`,
    points: points.map((p) => ({ x: roundCoord(p.x), z: roundCoord(p.z) })),
    ...(color ? { color } : {}),
  };
  return {
    ...floor,
    floorPolygons: [...basePolygons, nextPoly],
  };
}

/**
 * Cuts a 1x1m (or `tileSize` x `tileSize`) axis-aligned grid tile out of every
 * floor polygon that overlaps it using Turf 2D polygon boolean difference.
 */
export function cutTileFromFloorPolygons(
  floor: FloorPlanData,
  tileMinX: number,
  tileMinZ: number,
  tileSize = 1,
): FloorPlanData {
  const basePolygons = getEffectiveFloorPolygons(floor);
  if (basePolygons.length === 0) return floor;

  const x1 = tileMinX;
  const z1 = tileMinZ;
  const x2 = tileMinX + tileSize;
  const z2 = tileMinZ + tileSize;

  const tileFeature = turfPolygon([
    [
      [x1, z1],
      [x2, z1],
      [x2, z2],
      [x1, z2],
      [x1, z1],
    ],
  ]);

  const nextPolygons: FloorPolygon2D[] = [];
  let changed = false;

  for (const poly of basePolygons) {
    // Quick AABB rejection
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const p of poly.points) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    if (maxX <= x1 || minX >= x2 || maxZ <= z1 || minZ >= z2) {
      nextPolygons.push(poly);
      continue;
    }

    const rings: number[][][] = [toClosedGeoRing(poly.points)];
    if (poly.holes) {
      for (const hole of poly.holes) {
        if (hole.length >= 3) {
          rings.push(toClosedGeoRing(hole));
        }
      }
    }

    try {
      const polyFeature = turfPolygon(rings);
      const diff = difference(featureCollection([polyFeature, tileFeature]));
      changed = true;
      if (!diff) {
        // Entire polygon was covered by the cut tile
        continue;
      }

      const geom = diff.geometry;
      const coordSets =
        geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;

      for (const polyCoords of coordSets) {
        const outer = fromGeoRing(polyCoords[0] ?? []);
        if (
          outer.length < 3 ||
          computePolygonArea2D(outer) < MIN_POLYGON_AREA
        ) {
          continue;
        }
        const holes = polyCoords
          .slice(1)
          .map(fromGeoRing)
          .filter(
            (h) => h.length >= 3 && computePolygonArea2D(h) >= MIN_POLYGON_AREA,
          );
        nextPolygons.push({
          id:
            coordSets.length === 1
              ? poly.id
              : `floor-${crypto.randomUUID().slice(0, 8)}`,
          points: outer,
          ...(holes.length > 0 ? { holes } : {}),
          ...(poly.color ? { color: poly.color } : {}),
        });
      }
    } catch {
      nextPolygons.push(poly);
    }
  }

  if (!changed) return floor;

  return {
    ...floor,
    floorPolygons: nextPolygons,
  };
}

/**
 * Checks whether any part of a grid tile `[tileMinX..tileMinX+size, tileMinZ..tileMinZ+size]`
 * overlaps any floor polygon (fast check using center + 4 inset corners + polygon vertex in tile).
 */
export function doesTileOverlapFloorPolygons(
  tileMinX: number,
  tileMinZ: number,
  polygons: FloorPolygon2D[],
  tileSize = 1,
): boolean {
  if (polygons.length === 0) return false;
  const eps = 0.05;
  const samples: FloorplanPoint2D[] = [
    { x: tileMinX + tileSize / 2, z: tileMinZ + tileSize / 2 },
    { x: tileMinX + eps, z: tileMinZ + eps },
    { x: tileMinX + tileSize - eps, z: tileMinZ + eps },
    { x: tileMinX + tileSize - eps, z: tileMinZ + tileSize - eps },
    { x: tileMinX + eps, z: tileMinZ + tileSize - eps },
  ];
  for (const s of samples) {
    if (isPointInFloorPolygons(s.x, s.z, polygons)) return true;
  }
  for (const poly of polygons) {
    for (const p of poly.points) {
      if (
        p.x >= tileMinX &&
        p.x <= tileMinX + tileSize &&
        p.z >= tileMinZ &&
        p.z <= tileMinZ + tileSize
      ) {
        return true;
      }
    }
  }
  return false;
}

export function floorPolygonToSvgPath(poly: FloorPolygon2D): string {
  const ringToPath = (pts: FloorplanPoint2D[]) => {
    if (pts.length < 3) return "";
    return (
      pts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.z}`).join(" ") +
      " Z"
    );
  };
  const parts = [ringToPath(poly.points)];
  if (poly.holes) {
    for (const hole of poly.holes) {
      const hp = ringToPath(hole);
      if (hp) parts.push(hp);
    }
  }
  return parts.join(" ");
}
