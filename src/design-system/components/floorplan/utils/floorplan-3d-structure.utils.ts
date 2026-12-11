// src/design-system/components/floorplan/utils/floorplan-3d-structure.utils.ts

import {
  STANDARD_DOOR_HEIGHT,
  STANDARD_FENCE_HEIGHT,
  STANDARD_FENCE_THICKNESS,
  STANDARD_WALL_HEIGHT,
  STANDARD_WALL_THICKNESS,
  STANDARD_WINDOW_HEIGHT,
  STANDARD_WINDOW_SILL_HEIGHT,
  WALL_PLINTH_HEIGHT,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorPlanData,
  FloorStair2D,
  FloorStructureSegment2D,
  WallOpening2D,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { computeWallExtrusionMetrics } from "@/design-system/components/floorplan/utils/floorplan-geometry.utils";
import * as THREE from "three";

const FLOORPLAN_3D_COLORS = {
  light: {
    wallTopCap: "#f4f4f4",
    wallBody: "#d4d4d4",
    openingFrame: "#3e4042ff",
    windowGlass: "#93c5fd",
    stairwellHole: "#5c5c5cff",
    floor: "#989898",
  },
  dark: {
    wallTopCap: "#6a717a",
    wallBody: "#565c64",
    openingFrame: "#000000ff",
    windowGlass: "#93c5fd",
    stairwellHole: "#424242ff",
    floor: "#3a3e44",
  },
} as const;

const toThreeColor = (hex: string) => new THREE.Color(hex.slice(0, 7));

let cachedFloorTexture: THREE.CanvasTexture | null = null;

function getArchitecturalFloorTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  if (cachedFloorTexture) return cachedFloorTexture;

  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(100, 116, 139, 0.28)";
    ctx.lineWidth = 1.5;
    const step = size / 4;
    for (let i = 0; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0);
      ctx.lineTo(i * step, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i * step);
      ctx.lineTo(size, i * step);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.anisotropy = Math.min(8, maxAnisotropy || 1);
  cachedFloorTexture = tex;
  return tex;
}

export function buildFloorStructureGroup(
  floor: FloorPlanData,
  opts: {
    wallOpacity: number;
    maxAnisotropy: number;
    isDark: boolean;
    stairwellHoles?: FloorStair2D[];
  },
): {
  group: THREE.Group;
  floorSurfaceMesh: THREE.Mesh;
  upperWallMaterials: THREE.MeshStandardMaterial[];
  upperWallMeshes: THREE.Mesh[];
} {
  const group = new THREE.Group();
  group.name = `floor_${floor.id}`;
  group.userData = { floorId: floor.id, baseElevationY: floor.elevationY };

  const upperWallMaterials: THREE.MeshStandardMaterial[] = [];
  const upperWallMeshes: THREE.Mesh[] = [];

  // 1. Floor slab (with optional stairwell cutout holes)
  // const slabThickness = 0.1;
  const floorTex = getArchitecturalFloorTexture(opts.maxAnisotropy);
  const palette = opts.isDark
    ? FLOORPLAN_3D_COLORS.dark
    : FLOORPLAN_3D_COLORS.light;
  const slabMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.floor),
    map: floorTex,
    roughness: 0.78,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });

  const slabW = floor.width;
  const slabD = floor.depth;
  const holes = opts.stairwellHoles ?? [];
  let floorSurfaceMesh: THREE.Mesh;
  if (holes.length === 0) {
    const planeGeo = new THREE.PlaneGeometry(slabW, slabD);
    planeGeo.rotateX(-Math.PI / 2);
    floorSurfaceMesh = new THREE.Mesh(planeGeo, slabMat);
  } else {
    const hw = slabW / 2;
    const hd = slabD / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-hw, -hd);
    shape.lineTo(hw, -hd);
    shape.lineTo(hw, hd);
    shape.lineTo(-hw, hd);
    shape.closePath();

    for (const st of holes) {
      const dx = st.x2 - st.x1;
      const dz = st.z2 - st.z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.1) continue;
      const nx = (-dz / len) * (st.width / 2);
      const nz = (dx / len) * (st.width / 2);
      // Note: Shape Y maps to -Z after rotateX(-PI/2)
      const holePts = [
        new THREE.Vector2(st.x1 - nx, -(st.z1 - nz)),
        new THREE.Vector2(st.x2 - nx, -(st.z2 - nz)),
        new THREE.Vector2(st.x2 + nx, -(st.z2 + nz)),
        new THREE.Vector2(st.x1 + nx, -(st.z1 + nz)),
      ];
      if (!THREE.ShapeUtils.isClockWise(holePts)) {
        holePts.reverse();
      }
      const holePath = new THREE.Path(holePts);
      holePath.closePath();
      shape.holes.push(holePath);
    }

    const slabGeo = new THREE.ShapeGeometry(shape);
    slabGeo.rotateX(-Math.PI / 2);
    floorSurfaceMesh = new THREE.Mesh(slabGeo, slabMat);
  }
  floorSurfaceMesh.receiveShadow = false;
  floorSurfaceMesh.userData = { isFloorSurface: true, floorId: floor.id };
  group.add(floorSurfaceMesh);

  if (holes.length > 0) {
    const holeMat = new THREE.MeshBasicMaterial({
      color: toThreeColor(palette.stairwellHole),
      side: THREE.DoubleSide,
    });
    for (const st of holes) {
      const dx = st.x2 - st.x1;
      const dz = st.z2 - st.z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.2) continue;
      const holeMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(len, st.width),
        holeMat,
      );
      holeMesh.rotation.x = -Math.PI / 2;
      holeMesh.rotation.z = -Math.atan2(dz, dx);
      holeMesh.position.set((st.x1 + st.x2) / 2, 0.002, (st.z1 + st.z2) / 2);
      group.add(holeMesh);
    }
  }

  // 2. Optional zone overlays
  for (const zone of floor.zones ?? []) {
    const zoneMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(zone.color),
      transparent: true,
      opacity: opts.isDark ? 0.16 : 0.11,
      roughness: 0.9,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const zoneMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(zone.width, zone.depth),
      zoneMat,
    );
    zoneMesh.rotation.x = -Math.PI / 2;
    zoneMesh.position.set(zone.x, 0.02, zone.z);
    group.add(zoneMesh);
  }

  const plainFloorMat = new THREE.MeshStandardMaterial({
    color: slabMat.color,
    roughness: 0.78,
    metalness: 0.06,
  });

  const wallTopCapMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.wallTopCap),
    roughness: 0.65,
    metalness: 0.1,
  });

  // 3. Shared materials for cutaway walls & always-visible frames
  const plinthMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.wallBody),
    roughness: 0.62,
    metalness: 0.1,
  });

  const isCutawayHidden = opts.wallOpacity <= 0.02;
  const upperWallMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.wallBody),
    roughness: 0.62,
    metalness: 0.1,
    transparent: opts.wallOpacity < 0.99,
    opacity: opts.wallOpacity,
  });
  upperWallMaterials.push(upperWallMat);

  const frameMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.openingFrame),
    roughness: 0.4,
    metalness: 0.45,
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.windowGlass),
    roughness: 0.12,
    metalness: 0.2,
    transparent: true,
    opacity: 0.32,
  });

  for (const seg of floor.segments) {
    if (seg.kind === "fence") {
      addFenceSegment(group, seg, plinthMat, frameMat);
    } else {
      addCutawayWallSegment({
        parent: group,
        seg,
        plinthMat,
        upperWallMat,
        frameMat,
        topCapMat: wallTopCapMat,
        glassMat,
        isCutawayHidden,
        upperWallMeshes,
      });
    }
  }

  // 4. Stairs (simple wedge ramp)
  for (const stair of floor.stairs ?? []) {
    addStairGroup(group, stair, floor.elevationY, plinthMat, plainFloorMat);
  }

  return { group, floorSurfaceMesh, upperWallMaterials, upperWallMeshes };
}

function addFenceSegment(
  parent: THREE.Group,
  seg: FloorStructureSegment2D,
  postMat: THREE.MeshStandardMaterial,
  railMat: THREE.MeshStandardMaterial,
) {
  const { length, centerX, centerZ, angleY } = computeWallExtrusionMetrics(seg);
  if (length < 0.1) return;

  const fg = new THREE.Group();
  fg.position.set(centerX, 0, centerZ);
  fg.rotation.y = angleY;

  const h = STANDARD_FENCE_HEIGHT;
  const t = STANDARD_FENCE_THICKNESS;

  // Top & mid horizontal rails
  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.08, t),
    railMat,
  );
  topRail.position.y = h - 0.04;
  topRail.castShadow = true;

  const midRail = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.06, t * 0.8),
    railMat,
  );
  midRail.position.y = h * 0.5;
  fg.add(topRail, midRail);

  // Vertical posts every ~1.2m
  const postCount = Math.max(2, Math.ceil(length / 1.2) + 1);
  const postGeo = new THREE.BoxGeometry(t, h, t);
  for (let i = 0; i < postCount; i++) {
    const px = -length / 2 + (i / (postCount - 1)) * length;
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(px, h / 2, 0);
    post.castShadow = true;
    fg.add(post);
  }

  parent.add(fg);
}

function addCutawayWallSegment(params: {
  parent: THREE.Group;
  seg: FloorStructureSegment2D;
  plinthMat: THREE.MeshStandardMaterial;
  upperWallMat: THREE.MeshStandardMaterial;
  frameMat: THREE.MeshStandardMaterial;
  topCapMat: THREE.MeshStandardMaterial;
  glassMat: THREE.MeshStandardMaterial;
  isCutawayHidden: boolean;
  upperWallMeshes: THREE.Mesh[];
}) {
  const {
    parent,
    seg,
    plinthMat,
    upperWallMat,
    frameMat,
    topCapMat,
    glassMat,
    isCutawayHidden,
    upperWallMeshes,
  } = params;

  const {
    length: rawLength,
    centerX,
    centerZ,
    angleY,
  } = computeWallExtrusionMetrics(seg);
  if (rawLength < 0.1) return;

  const wg = new THREE.Group();
  wg.position.set(centerX, 0, centerZ);
  wg.rotation.y = angleY;

  const h = STANDARD_WALL_HEIGHT;
  const plinthH = WALL_PLINTH_HEIGHT;
  const t = STANDARD_WALL_THICKNESS;
  const length = rawLength + t;

  const sortedOpenings: WallOpening2D[] = [...(seg.openings ?? [])].sort(
    (a, b) => a.offsetRatio - b.offsetRatio,
  );

  // Build horizontal spans between openings
  let cursor = -length / 2;
  const spans: { start: number; end: number; opening?: WallOpening2D }[] = [];

  for (const op of sortedOpenings) {
    const center = -length / 2 + op.offsetRatio * length;
    const opStart = Math.max(-length / 2, center - op.width / 2);
    const opEnd = Math.min(length / 2, center + op.width / 2);
    if (opStart > cursor + 0.02) {
      spans.push({ start: cursor, end: opStart });
    }
    if (opEnd > opStart + 0.1) {
      spans.push({ start: opStart, end: opEnd, opening: op });
    }
    cursor = Math.max(cursor, opEnd);
  }

  if (cursor < length / 2 - 0.02) {
    spans.push({ start: cursor, end: length / 2 });
  }

  const addBox = (
    w: number,
    bh: number,
    d: number,
    x: number,
    y: number,
    mat: THREE.Material,
    isUpper = false,
  ) => {
    if (w <= 0.01 || bh <= 0.01) return;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, bh, d), mat);
    mesh.position.set(x, y, 0);
    mesh.castShadow = !isUpper || !isCutawayHidden;
    mesh.receiveShadow = true;
    if (isUpper) {
      mesh.visible = !isCutawayHidden;
      upperWallMeshes.push(mesh);
    }
    wg.add(mesh);
  };

  for (const span of spans) {
    const spanW = span.end - span.start;
    const spanX = (span.start + span.end) / 2;

    if (!span.opening) {
      // Solid wall: plinth (always visible) + upper wall (follows wallOpacity)
      addBox(spanW, plinthH, t, spanX, plinthH / 2, plinthMat, false);
      addBox(
        spanW,
        h - plinthH,
        t,
        spanX,
        plinthH + (h - plinthH) / 2,
        upperWallMat,
        true,
      );
      continue;
    }

    const op = span.opening;
    const frameT = 0.06;
    const frameD = t + 0.04;

    if (op.kind === "door") {
      const doorH = STANDARD_DOOR_HEIGHT;
      // Upper lintel above door
      addBox(
        spanW,
        h - doorH,
        t,
        spanX,
        doorH + (h - doorH) / 2,
        upperWallMat,
        true,
      );

      // Door frame (left, right, top header — open at bottom to floor)
      addBox(
        frameT,
        doorH,
        frameD,
        span.start + frameT / 2,
        doorH / 2,
        frameMat,
      );
      addBox(frameT, doorH, frameD, span.end - frameT / 2, doorH / 2, frameMat);
      addBox(spanW, frameT, frameD, spanX, doorH - frameT / 2, frameMat);
    } else {
      // Window: sill = 1.10m, height = 1.10m, top aligned at 2.20m
      const sillH = STANDARD_WINDOW_SILL_HEIGHT;
      const winH = STANDARD_WINDOW_HEIGHT;
      const topY = sillH + winH;

      // Plinth + lower sill wall
      addBox(spanW, plinthH, t, spanX, plinthH / 2, plinthMat, false);
      addBox(
        spanW,
        sillH - plinthH,
        t,
        spanX,
        plinthH + (sillH - plinthH) / 2,
        upperWallMat,
        true,
      );
      // Lintel above window
      addBox(
        spanW,
        h - topY,
        t,
        spanX,
        topY + (h - topY) / 2,
        upperWallMat,
        true,
      );

      // Full 4-sided window frame + glass — ALWAYS visible
      addBox(
        frameT,
        winH,
        frameD,
        span.start + frameT / 2,
        sillH + winH / 2,
        frameMat,
      );
      addBox(
        frameT,
        winH,
        frameD,
        span.end - frameT / 2,
        sillH + winH / 2,
        frameMat,
      );
      addBox(spanW, frameT, frameD, spanX, sillH + frameT / 2, frameMat);
      addBox(spanW, frameT, frameD, spanX, topY - frameT / 2, frameMat);
      addBox(
        Math.max(0.05, spanW - frameT * 2),
        Math.max(0.05, winH - frameT * 2),
        0.02,
        spanX,
        sillH + winH / 2,
        glassMat,
      );
    }
  }

  // Subtle top cap on wall matching floor color
  addBox(length, 0.03, t + 0.01, 0, h + 0.015, topCapMat, true);

  parent.add(wg);
}

function addStairGroup(
  parent: THREE.Group,
  stair: FloorStair2D,
  floorBaseY: number,
  rampMat: THREE.MeshStandardMaterial,
  topFaceMat: THREE.MeshStandardMaterial,
) {
  const dx = stair.x2 - stair.x1;
  const dz = stair.z2 - stair.z1;
  const length = Math.hypot(dx, dz);
  if (length < 0.2) return;

  const startLocalY = stair.elevationStart - floorBaseY;
  const endLocalY = stair.elevationEnd - floorBaseY;
  const rise = endLocalY - startLocalY;

  const sg = new THREE.Group();
  sg.position.set(
    (stair.x1 + stair.x2) / 2,
    startLocalY,
    (stair.z1 + stair.z2) / 2,
  );
  sg.rotation.y = -Math.atan2(dz, dx);

  // Simple wedge / ramp profile extruded along stair width
  const shape = new THREE.Shape();
  const halfL = length / 2;
  if (rise >= 0) {
    shape.moveTo(-halfL, 0);
    shape.lineTo(halfL, 0);
    shape.lineTo(halfL, Math.max(0.1, rise));
    shape.closePath();
  } else {
    shape.moveTo(-halfL, 0);
    shape.lineTo(halfL, rise);
    shape.lineTo(halfL, 0);
    shape.closePath();
  }

  const rampGeo = new THREE.ExtrudeGeometry(shape, {
    depth: stair.width,
    bevelEnabled: false,
  });
  rampGeo.translate(0, 0, -stair.width / 2);
  const rampMesh = new THREE.Mesh(rampGeo, rampMat);
  rampMesh.castShadow = false;
  rampMesh.receiveShadow = false;
  sg.add(rampMesh);

  // Top slope face uses floor material
  const effRise = rise >= 0 ? Math.max(0.1, rise) : rise;
  const slopeLen = Math.hypot(length, effRise);
  const slopeAngle = Math.atan2(effRise, length);
  const topFaceGeo = new THREE.BoxGeometry(slopeLen, 0.02, stair.width);
  const topFaceMesh = new THREE.Mesh(topFaceGeo, topFaceMat);
  topFaceMesh.position.set(0, effRise / 2 + 0.01, 0);
  topFaceMesh.rotation.z = slopeAngle;
  topFaceMesh.castShadow = false;
  topFaceMesh.receiveShadow = false;
  sg.add(topFaceMesh);

  // Subtle horizontal step lines on the stair slope
  const stepCount = Math.max(2, Math.floor(length / 0.35));
  const linePts: THREE.Vector3[] = [];
  for (let i = 1; i < stepCount; i++) {
    const tRatio = i / stepCount;
    const lx = -halfL + tRatio * length;
    const ly = tRatio * effRise + 0.025;
    linePts.push(
      new THREE.Vector3(lx, ly, -stair.width / 2 + 0.03),
      new THREE.Vector3(lx, ly, stair.width / 2 - 0.03),
    );
  }
  const stepLinesGeo = new THREE.BufferGeometry().setFromPoints(linePts);
  const stepLinesMat = new THREE.LineBasicMaterial({
    color: 0x475569,
    transparent: true,
    opacity: 0.45,
  });
  sg.add(new THREE.LineSegments(stepLinesGeo, stepLinesMat));

  parent.add(sg);
}
