// src/design-system/components/floorplan/utils/floorplan-stair-3d.utils.ts

import { DEFAULT_STAIR_WIDTH } from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  EyedropperStairTemplate,
  FloorPlanData,
  FloorStair2D,
  FloorStairShape,
} from "@/design-system/components/floorplan/types/floorplan.type";

function snapHalf(val: number): number {
  return Math.round(val * 2) / 2;
}

function roundCoord(val: number): number {
  return Math.round(val * 1000) / 1000;
}

/** Captures reusable geometry and dimensions from an existing stair for eyedropper copy. */
export function createEyedropperStairTemplate(
  stair: FloorStair2D,
): EyedropperStairTemplate {
  const origin = stair.points?.[0] ?? { x: stair.x1, z: stair.z1 };
  return {
    shape: stair.shape ?? "stair",
    width: stair.width,
    dx: stair.x2 - stair.x1,
    dz: stair.z2 - stair.z1,
    pointOffsets: stair.points?.map((p) => ({
      dx: p.x - origin.x,
      dz: p.z - origin.z,
    })),
    elevationSpan: stair.elevationEnd - stair.elevationStart,
  };
}

/** Instantiates a new stair from an eyedropper template at the target floor position. */
export function createStairFromTemplate(
  tpl: EyedropperStairTemplate,
  x: number,
  z: number,
  elevationStart: number,
  disableSnap = false,
): FloorStair2D {
  const sx = disableSnap ? roundCoord(x) : snapHalf(x);
  const sz = disableSnap ? roundCoord(z) : snapHalf(z);
  const points = tpl.pointOffsets?.map((off) => ({
    x: roundCoord(sx + off.dx),
    z: roundCoord(sz + off.dz),
  }));
  return {
    id: `stair-${crypto.randomUUID().slice(0, 8)}`,
    shape: tpl.shape,
    x1: sx,
    z1: sz,
    x2: roundCoord(sx + tpl.dx),
    z2: roundCoord(sz + tpl.dz),
    points,
    width: tpl.width,
    elevationStart,
    elevationEnd: elevationStart + tpl.elevationSpan,
  };
}

export function createDefaultStair(
  shape: FloorStairShape,
  x: number,
  z: number,
  elevationStart: number,
  elevationEnd: number,
  disableSnap = false,
): FloorStair2D {
  const sx = disableSnap ? roundCoord(x) : snapHalf(x);
  const sz = disableSnap ? roundCoord(z) : snapHalf(z);
  const id = `stair-${crypto.randomUUID().slice(0, 8)}`;

  if (shape === "stair-l") {
    const pts = [
      { x: sx, z: sz },
      { x: sx + 2, z: sz },
      { x: sx + 2, z: sz + 2 },
    ];
    return {
      id,
      shape: "stair-l",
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

  if (shape === "stair-u") {
    const stepZ = DEFAULT_STAIR_WIDTH;
    const pts = [
      { x: sx, z: sz },
      { x: sx + 2.5, z: sz },
      { x: sx + 2.5, z: sz + stepZ },
      { x: sx, z: sz + stepZ },
    ];
    return {
      id,
      shape: "stair-u",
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
    shape: "stair",
    x1: sx,
    z1: sz,
    x2: sx + 3,
    z2: sz,
    width: DEFAULT_STAIR_WIDTH,
    elevationStart,
    elevationEnd,
  };
}

/** Computes all outer world-space XY(Z) footprint corners of a stair across flights and landings. */
function getStairFootprintCorners(
  stair: FloorStair2D,
): Array<{ x: number; z: number }> {
  const stairW = stair.width || DEFAULT_STAIR_WIDTH;
  const halfW = stairW / 2;
  const { flights, landings } = decomposeStairParts(stair);
  const corners: Array<{ x: number; z: number }> = [];

  for (const f of flights) {
    const fdx = f.x2 - f.x1;
    const fdz = f.z2 - f.z1;
    const flen = Math.hypot(fdx, fdz) || 1;
    const nx = (-fdz / flen) * halfW;
    const nz = (fdx / flen) * halfW;
    corners.push(
      { x: f.x1 - nx, z: f.z1 - nz },
      { x: f.x1 + nx, z: f.z1 + nz },
      { x: f.x2 - nx, z: f.z2 - nz },
      { x: f.x2 + nx, z: f.z2 + nz },
    );
  }
  for (const l of landings) {
    const c = Math.cos(l.angleY);
    const s = Math.sin(l.angleY);
    const hw = l.w / 2;
    const hd = l.d / 2;
    for (const [lx, lz] of [
      [-hw, -hd],
      [hw, -hd],
      [hw, hd],
      [-hw, hd],
    ]) {
      corners.push({ x: l.cx + lx * c + lz * s, z: l.cz - lx * s + lz * c });
    }
  }

  return corners;
}

/** Returns the axis-aligned world-space bounding box of a stair footprint. */
export function getStairWorldBounds(stair: FloorStair2D): {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
} | null {
  const corners = getStairFootprintCorners(stair);
  if (corners.length === 0) return null;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const pt of corners) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.z < minZ) minZ = pt.z;
    if (pt.z > maxZ) maxZ = pt.z;
  }
  return { minX, maxX, minZ, maxZ };
}

/** Snaps an axis bounding interval's nearest edge after applying delta onto the 0.5m grid. */
function snapAxisBoundsToHalfGrid(
  minVal: number,
  maxVal: number,
  delta: number,
): number {
  const rawMin = minVal + delta;
  const rawMax = maxVal + delta;
  const snappedMin = snapHalf(rawMin);
  const snappedMax = snapHalf(rawMax);
  return Math.abs(snappedMin - rawMin) <= Math.abs(snappedMax - rawMax)
    ? snappedMin - minVal
    : snappedMax - maxVal;
}

export function translateStair(
  stair: FloorStair2D,
  dx: number,
  dz: number,
  disableSnap = false,
): FloorStair2D {
  let sdx = disableSnap ? roundCoord(dx) : snapHalf(dx);
  let sdz = disableSnap ? roundCoord(dz) : snapHalf(dz);
  if (!disableSnap) {
    const bounds = getStairWorldBounds(stair);
    if (bounds) {
      sdx = snapAxisBoundsToHalfGrid(bounds.minX, bounds.maxX, dx);
      sdz = snapAxisBoundsToHalfGrid(bounds.minZ, bounds.maxZ, dz);
    }
  }
  return {
    ...stair,
    x1: roundCoord(stair.x1 + sdx),
    z1: roundCoord(stair.z1 + sdz),
    x2: roundCoord(stair.x2 + sdx),
    z2: roundCoord(stair.z2 + sdz),
    points: stair.points?.map((p) => ({
      x: roundCoord(p.x + sdx),
      z: roundCoord(p.z + sdz),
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
    x: roundCoord(cx - (p.z - cz)),
    z: roundCoord(cz + (p.x - cx)),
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
  const halfW = (stair.width || DEFAULT_STAIR_WIDTH) / 2;
  if (stair.shape === "stair-l" && stair.points && stair.points.length >= 3) {
    const [p0, p1, p2] = stair.points;
    const leg1 = Math.hypot(p1.x - p0.x, p1.z - p0.z) + halfW;
    const leg2 = Math.hypot(p2.x - p1.x, p2.z - p1.z) + halfW;
    return {
      length: Number((leg1 + leg2).toFixed(2)),
      lengthX: Number(leg1.toFixed(2)),
      lengthY: Number(leg2.toFixed(2)),
    };
  }
  if (stair.shape === "stair-u" && stair.points && stair.points.length >= 4) {
    const [p0, p1] = stair.points;
    const len = Math.hypot(p1.x - p0.x, p1.z - p0.z) + halfW;
    return {
      length: Number(len.toFixed(2)),
      lengthX: Number(len.toFixed(2)),
      lengthY: Number(len.toFixed(2)),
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
  const cur = Math.hypot(dx, dz);
  const ux = cur > 1e-6 ? dx / cur : 1;
  const uz = cur > 1e-6 ? dz / cur : 0;
  return {
    ...stair,
    width: stair.width || DEFAULT_STAIR_WIDTH,
    x2: roundCoord(stair.x1 + ux * len),
    z2: roundCoord(stair.z1 + uz * len),
  };
}

export function resizeLStair(
  stair: FloorStair2D,
  nextLengthX: number,
  nextLengthY: number,
): FloorStair2D {
  if (!stair.points || stair.points.length < 3) return stair;
  const [p0, p1, p2] = stair.points;
  const stairW = stair.width || DEFAULT_STAIR_WIDTH;
  const halfW = stairW / 2;
  const lx = Math.max(halfW, nextLengthX - halfW);
  const ly = Math.max(halfW, nextLengthY - halfW);

  const d1x = p1.x - p0.x;
  const d1z = p1.z - p0.z;
  const cur1 = Math.hypot(d1x, d1z);
  const u1x = cur1 > 1e-6 ? d1x / cur1 : 1;
  const u1z = cur1 > 1e-6 ? d1z / cur1 : 0;

  const d2x = p2.x - p1.x;
  const d2z = p2.z - p1.z;
  const cur2 = Math.hypot(d2x, d2z);
  const u2x = cur2 > 1e-6 ? d2x / cur2 : -u1z;
  const u2z = cur2 > 1e-6 ? d2z / cur2 : u1x;

  const np1 = {
    x: roundCoord(p0.x + u1x * lx),
    z: roundCoord(p0.z + u1z * lx),
  };
  const np2 = {
    x: roundCoord(np1.x + u2x * ly),
    z: roundCoord(np1.z + u2z * ly),
  };

  return {
    ...stair,
    width: stairW,
    x1: p0.x,
    z1: p0.z,
    x2: np2.x,
    z2: np2.z,
    points: [p0, np1, np2],
  };
}

export function resizeUStair(
  stair: FloorStair2D,
  nextLength: number,
): FloorStair2D {
  if (!stair.points || stair.points.length < 4) return stair;
  const [p0, p1, p2, p3] = stair.points;
  const stairW = stair.width || DEFAULT_STAIR_WIDTH;
  const halfW = stairW / 2;
  const len = Math.max(halfW, nextLength - halfW);

  const dx = p1.x - p0.x;
  const dz = p1.z - p0.z;
  const cur = Math.hypot(dx, dz);
  const ux = cur > 1e-6 ? dx / cur : 1;
  const uz = cur > 1e-6 ? dz / cur : 0;

  const np1 = {
    x: roundCoord(p0.x + ux * len),
    z: roundCoord(p0.z + uz * len),
  };
  const bridgeX = p2.x - p1.x;
  const bridgeZ = p2.z - p1.z;
  const np2 = {
    x: roundCoord(np1.x + bridgeX),
    z: roundCoord(np1.z + bridgeZ),
  };

  return {
    ...stair,
    width: stairW,
    x1: p0.x,
    z1: p0.z,
    x2: p3.x,
    z2: p3.z,
    points: [p0, np1, np2, p3],
  };
}

export function resizeStairThickness(
  stair: FloorStair2D,
  nextWidth: number,
): FloorStair2D {
  const w = roundCoord(Math.max(0.4, nextWidth));

  if (stair.shape === "stair-l" && stair.points && stair.points.length >= 3) {
    const prevDims = getStairDimensions(stair);
    return resizeLStair(
      { ...stair, width: w },
      prevDims.lengthX,
      prevDims.lengthY,
    );
  }

  if (stair.shape === "stair-u" && stair.points && stair.points.length >= 4) {
    const prevDims = getStairDimensions(stair);
    const [p0, p1, p2] = stair.points;
    const halfW = w / 2;
    const len = Math.max(halfW, prevDims.length - halfW);

    const fdx = p1.x - p0.x;
    const fdz = p1.z - p0.z;
    const flen = Math.hypot(fdx, fdz);
    const fux = flen > 1e-6 ? fdx / flen : 1;
    const fuz = flen > 1e-6 ? fdz / flen : 0;

    const np1 = {
      x: roundCoord(p0.x + fux * len),
      z: roundCoord(p0.z + fuz * len),
    };

    const bx = p2.x - p1.x;
    const bz = p2.z - p1.z;
    const blen = Math.hypot(bx, bz);
    const bux = blen > 1e-6 ? bx / blen : -fuz;
    const buz = blen > 1e-6 ? bz / blen : fux;

    const np2 = {
      x: roundCoord(np1.x + bux * w),
      z: roundCoord(np1.z + buz * w),
    };
    const np3 = {
      x: roundCoord(p0.x + bux * w),
      z: roundCoord(p0.z + buz * w),
    };

    return {
      ...stair,
      width: w,
      x1: p0.x,
      z1: p0.z,
      x2: np3.x,
      z2: np3.z,
      points: [p0, np1, np2, np3],
    };
  }

  return {
    ...stair,
    width: w,
  };
}

export function decomposeStairParts(stair: FloorStair2D): {
  flights: Array<{
    x1: number;
    z1: number;
    x2: number;
    z2: number;
    startRatio: number;
    endRatio: number;
  }>;
  landings: Array<{
    cx: number;
    cz: number;
    w: number;
    d: number;
    angleY: number;
    angleDeg: number;
    elevRatio: number;
  }>;
} {
  const stairW = stair.width || DEFAULT_STAIR_WIDTH;
  const halfW = stairW / 2;
  const pts =
    stair.points && stair.points.length >= 2
      ? stair.points
      : [
          { x: stair.x1, z: stair.z1 },
          { x: stair.x2, z: stair.z2 },
        ];

  if (pts.length === 3) {
    const [p0, p1, p2] = pts;
    const len1 = Math.hypot(p1.x - p0.x, p1.z - p0.z) || 1;
    const len2 = Math.hypot(p2.x - p1.x, p2.z - p1.z) || 1;
    const u1x = (p1.x - p0.x) / len1;
    const u1z = (p1.z - p0.z) / len1;
    const u2x = (p2.x - p1.x) / len2;
    const u2z = (p2.z - p1.z) / len2;
    const trim1 = len1 > halfW + 0.2 ? halfW : 0;
    const trim2 = len2 > halfW + 0.2 ? halfW : 0;
    const midRatio = len1 / (len1 + len2);
    const angleY = -Math.atan2(u1z, u1x);
    return {
      flights: [
        {
          x1: p0.x,
          z1: p0.z,
          x2: p1.x - u1x * trim1,
          z2: p1.z - u1z * trim1,
          startRatio: 0,
          endRatio: midRatio,
        },
        {
          x1: p1.x + u2x * trim2,
          z1: p1.z + u2z * trim2,
          x2: p2.x,
          z2: p2.z,
          startRatio: midRatio,
          endRatio: 1,
        },
      ],
      landings: [
        {
          cx: p1.x,
          cz: p1.z,
          w: stairW,
          d: stairW,
          angleY,
          angleDeg: (-angleY * 180) / Math.PI,
          elevRatio: midRatio,
        },
      ],
    };
  }

  if (pts.length >= 4) {
    const [p0, p1, p2, p3] = pts;
    const len1 = Math.hypot(p1.x - p0.x, p1.z - p0.z) || 1;
    const len2 = Math.hypot(p3.x - p2.x, p3.z - p2.z) || 1;
    const u1x = (p1.x - p0.x) / len1;
    const u1z = (p1.z - p0.z) / len1;
    const u2x = (p3.x - p2.x) / len2;
    const u2z = (p3.z - p2.z) / len2;
    const trim1 = len1 > halfW + 0.2 ? halfW : 0;
    const trim2 = len2 > halfW + 0.2 ? halfW : 0;
    const bridgeSpan = Math.hypot(p2.x - p1.x, p2.z - p1.z);
    const angleY = -Math.atan2(u1z, u1x);
    return {
      flights: [
        {
          x1: p0.x,
          z1: p0.z,
          x2: p1.x - u1x * trim1,
          z2: p1.z - u1z * trim1,
          startRatio: 0,
          endRatio: 0.5,
        },
        {
          x1: p2.x + u2x * trim2,
          z1: p2.z + u2z * trim2,
          x2: p3.x,
          z2: p3.z,
          startRatio: 0.5,
          endRatio: 1,
        },
      ],
      landings: [
        {
          cx: (p1.x + p2.x) / 2,
          cz: (p1.z + p2.z) / 2,
          w: stairW,
          d: bridgeSpan + stairW,
          angleY,
          angleDeg: (-angleY * 180) / Math.PI,
          elevRatio: 0.5,
        },
      ],
    };
  }

  return {
    flights: [
      {
        x1: pts[0].x,
        z1: pts[0].z,
        x2: pts[1].x,
        z2: pts[1].z,
        startRatio: 0,
        endRatio: 1,
      },
    ],
    landings: [],
  };
}

export function getStairIndicatorTransform(stair: FloorStair2D): {
  cx: number;
  cz: number;
  rotY: number;
  w: number;
  d: number;
} {
  const pts =
    stair.points && stair.points.length >= 2
      ? stair.points
      : [
          { x: stair.x1, z: stair.z1 },
          { x: stair.x2, z: stair.z2 },
        ];
  const p0 = pts[0];
  const p1 = pts[1] ?? pts[0];
  const dx = p0.x - p1.x;
  const dz = p0.z - p1.z;
  const rotY = Math.atan2(dx, dz);

  // Local axes: +Z = forward (rotY), +X = right
  const fx = Math.sin(rotY);
  const fz = Math.cos(rotY);
  const rx = Math.cos(rotY);
  const rz = -Math.sin(rotY);

  const stairW = stair.width || DEFAULT_STAIR_WIDTH;
  const corners = getStairFootprintCorners(stair);

  if (corners.length === 0) {
    return { cx: stair.x1, cz: stair.z1, rotY, w: stairW, d: 1 };
  }

  let minR = Infinity;
  let maxR = -Infinity;
  let minF = Infinity;
  let maxF = -Infinity;
  for (const pt of corners) {
    const pr = pt.x * rx + pt.z * rz;
    const pf = pt.x * fx + pt.z * fz;
    if (pr < minR) minR = pr;
    if (pr > maxR) maxR = pr;
    if (pf < minF) minF = pf;
    if (pf > maxF) maxF = pf;
  }

  const midR = (minR + maxR) / 2;
  const midF = (minF + maxF) / 2;
  return {
    cx: midR * rx + midF * fx,
    cz: midR * rz + midF * fz,
    rotY,
    w: Math.max(0.5, maxR - minR),
    d: Math.max(0.5, maxF - minF),
  };
}

export function isHoveringPlacementStructure(
  floor: FloorPlanData,
  rawX: number,
  rawZ: number,
): boolean {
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
      return true;
    }
  }

  for (const seg of floor.segments) {
    for (const op of seg.openings ?? []) {
      const ox = seg.x1 + op.offsetRatio * (seg.x2 - seg.x1);
      const oz = seg.z1 + op.offsetRatio * (seg.z2 - seg.z1);
      if (Math.hypot(rawX - ox, rawZ - oz) <= 0.85) {
        return true;
      }
    }
  }

  return false;
}
