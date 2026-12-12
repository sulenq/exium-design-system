// src/design-system/components/floorplan/utils/floorplan-stair-3d.utils.ts

import { DEFAULT_STAIR_WIDTH } from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorStair2D,
  FloorStairShape,
} from "@/design-system/components/floorplan/types/floorplan.type";

function snapHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

export function createDefaultStair(
  shape: FloorStairShape,
  x: number,
  z: number,
  elevationStart: number,
  elevationEnd: number,
): FloorStair2D {
  const sx = snapHalf(x);
  const sz = snapHalf(z);
  const id = `stair-${crypto.randomUUID().slice(0, 8)}`;

  if (shape === "l-shape") {
    const pts = [
      { x: sx, z: sz },
      { x: sx + 2, z: sz },
      { x: sx + 2, z: sz + 2 },
    ];
    return {
      id,
      shape: "l-shape",
      x1: pts[0].x,
      z1: pts[0].z,
      x2: pts[2].x,
      z2: pts[2].z,
      points: pts,
      width: DEFAULT_STAIR_WIDTH,
      elevationStart,
      elevationEnd,
    };
  }

  if (shape === "u-shape") {
    const pts = [
      { x: sx, z: sz },
      { x: sx + 2, z: sz },
      { x: sx + 2, z: sz + DEFAULT_STAIR_WIDTH },
      { x: sx, z: sz + DEFAULT_STAIR_WIDTH },
    ];
    return {
      id,
      shape: "u-shape",
      x1: pts[0].x,
      z1: pts[0].z,
      x2: pts[3].x,
      z2: pts[3].z,
      points: pts,
      width: DEFAULT_STAIR_WIDTH,
      elevationStart,
      elevationEnd,
    };
  }

  return {
    id,
    shape: "straight",
    x1: sx,
    z1: sz,
    x2: sx + 3,
    z2: sz,
    width: DEFAULT_STAIR_WIDTH,
    elevationStart,
    elevationEnd,
  };
}

export function translateStair(
  stair: FloorStair2D,
  dx: number,
  dz: number,
): FloorStair2D {
  return {
    ...stair,
    x1: snapHalf(stair.x1 + dx),
    z1: snapHalf(stair.z1 + dz),
    x2: snapHalf(stair.x2 + dx),
    z2: snapHalf(stair.z2 + dz),
    points: stair.points?.map((p) => ({
      x: snapHalf(p.x + dx),
      z: snapHalf(p.z + dz),
    })),
  };
}

export function rotateStair90(stair: FloorStair2D): FloorStair2D {
  const pts = stair.points ?? [
    { x: stair.x1, z: stair.z1 },
    { x: stair.x2, z: stair.z2 },
  ];
  const cx = pts.reduce((acc, p) => acc + p.x, 0) / pts.length;
  const cz = pts.reduce((acc, p) => acc + p.z, 0) / pts.length;

  const rotatePt = (p: { x: number; z: number }) => ({
    x: snapHalf(cx - (p.z - cz)),
    z: snapHalf(cz + (p.x - cx)),
  });

  const nextPts = pts.map(rotatePt);
  const first = nextPts[0];
  const last = nextPts[nextPts.length - 1];

  return {
    ...stair,
    x1: first.x,
    z1: first.z,
    x2: last.x,
    z2: last.z,
    points: stair.points ? nextPts : undefined,
  };
}

export function getStairDimensions(stair: FloorStair2D): {
  length: number;
  lengthX: number;
  lengthY: number;
} {
  if (stair.shape === "l-shape" && stair.points && stair.points.length >= 3) {
    const [p0, p1, p2] = stair.points;
    const leg1 = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    const leg2 = Math.hypot(p2.x - p1.x, p2.z - p1.z);
    return {
      length: leg1 + leg2,
      lengthX: Number(leg1.toFixed(2)),
      lengthY: Number(leg2.toFixed(2)),
    };
  }
  const len = Math.hypot(stair.x2 - stair.x1, stair.z2 - stair.z1);
  return {
    length: Number(len.toFixed(2)),
    lengthX: Number(len.toFixed(2)),
    lengthY: Number(len.toFixed(2)),
  };
}

export function resizeStraightStair(
  stair: FloorStair2D,
  nextLength: number,
): FloorStair2D {
  const len = Math.max(1, nextLength);
  const dx = stair.x2 - stair.x1;
  const dz = stair.z2 - stair.z1;
  const cur = Math.hypot(dx, dz) || 1;
  const ux = dx / cur;
  const uz = dz / cur;
  return {
    ...stair,
    width: DEFAULT_STAIR_WIDTH,
    x2: snapHalf(stair.x1 + ux * len),
    z2: snapHalf(stair.z1 + uz * len),
  };
}

export function resizeLStair(
  stair: FloorStair2D,
  nextLengthX: number,
  nextLengthY: number,
): FloorStair2D {
  if (!stair.points || stair.points.length < 3) return stair;
  const [p0, p1, p2] = stair.points;
  const lx = Math.max(1, nextLengthX);
  const ly = Math.max(1, nextLengthY);

  const d1x = p1.x - p0.x;
  const d1z = p1.z - p0.z;
  const cur1 = Math.hypot(d1x, d1z) || 1;
  const u1x = d1x / cur1;
  const u1z = d1z / cur1;

  const d2x = p2.x - p1.x;
  const d2z = p2.z - p1.z;
  const cur2 = Math.hypot(d2x, d2z) || 1;
  const u2x = d2x / cur2;
  const u2z = d2z / cur2;

  const np1 = {
    x: snapHalf(p0.x + u1x * lx),
    z: snapHalf(p0.z + u1z * lx),
  };
  const np2 = {
    x: snapHalf(np1.x + u2x * ly),
    z: snapHalf(np1.z + u2z * ly),
  };

  return {
    ...stair,
    width: DEFAULT_STAIR_WIDTH,
    x1: p0.x,
    z1: p0.z,
    x2: np2.x,
    z2: np2.z,
    points: [p0, np1, np2],
  };
}

