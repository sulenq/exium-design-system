// src/design-system/components/floorplan/utils/floorplan-3d-structure.utils.ts

import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_STAIR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  STANDARD_DECORATIVE_BLOCK_HEIGHT,
  STANDARD_DOOR_HEIGHT,
  STANDARD_FENCE_HEIGHT,
  STANDARD_FENCE_THICKNESS,
  STANDARD_WALL_HEIGHT,
  STANDARD_WALL_THICKNESS,
  STANDARD_WINDOW_HEIGHT,
  STANDARD_WINDOW_SILL_HEIGHT,
  WALL_PLINTH_HEIGHT,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import { FLOORPLAN_3D_COLORS } from "@/design-system/components/floorplan/constants/floorplan.structure-colors.constants";
import type {
  FloorDecorativeBlock2D,
  FloorPlanData,
  FloorStair2D,
  FloorStructureSegment2D,
  WallOpening2D,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { computeWallExtrusionMetrics } from "@/design-system/components/floorplan/utils/floorplan.geometry.utils";
import {
  getEffectiveFloorPolygons,
  isPointInFloorPolygon,
} from "@/design-system/components/floorplan/utils/floorplan.polygon.utils";
import {
  decomposeStairParts,
  getStairIndicatorTransform,
} from "@/design-system/components/floorplan/utils/floorplan.stair-3d.utils";
import { buildLabelSprite } from "@/design-system/components/floorplan/utils/floorplan.3d-label.utils";
import * as THREE from "three";

const toThreeColor = (hex: string) => new THREE.Color(hex.slice(0, 7));

let cachedFloorTexture: THREE.CanvasTexture | null = null;

function getArchitecturalFloorTexture(
  maxAnisotropy: number,
  slabW: number,
  slabD: number,
): THREE.CanvasTexture {
  if (!cachedFloorTexture) {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(0, 0, size, size);

      ctx.strokeStyle = "rgba(51, 65, 85, 0.42)";
      ctx.lineWidth = 2;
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

    const base = new THREE.CanvasTexture(canvas);
    base.colorSpace = THREE.SRGBColorSpace;
    base.wrapS = THREE.RepeatWrapping;
    base.wrapT = THREE.RepeatWrapping;
    base.anisotropy = Math.min(8, maxAnisotropy || 1);
    cachedFloorTexture = base;
  }

  const tex = cachedFloorTexture.clone();
  tex.needsUpdate = true;
  tex.repeat.set(Math.max(0.25, slabW / 4), Math.max(0.25, slabD / 4));
  return tex;
}

export function buildFloorStructureGroup(
  floor: FloorPlanData,
  opts: {
    wallOpacity: number;
    maxAnisotropy: number;
    isDark: boolean;
    stairwellHoles?: FloorStair2D[];
    showLotGrid?: boolean;
    showLabels?: boolean;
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

  // 1. Lot raycast surface (invisible plane covering valid buildable lot)
  const slabThickness = 0.08;
  const palette = opts.isDark
    ? FLOORPLAN_3D_COLORS.dark
    : FLOORPLAN_3D_COLORS.light;

  const floorSurfaceMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(floor.width, floor.depth),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  floorSurfaceMesh.rotation.x = -Math.PI / 2;
  floorSurfaceMesh.position.set(0, 0.01, 0);
  floorSurfaceMesh.userData = { isFloorSurface: true, floorId: floor.id };
  group.add(floorSurfaceMesh);

  // 1b. Optional lot boundary grid (buildable land guide without slab, aligned to integer world grid matching 2D)
  if (opts.showLotGrid) {
    const hw = floor.width / 2;
    const hd = floor.depth / 2;
    const gridVerts: number[] = [];
    // Outer boundary rectangle
    gridVerts.push(
      -hw,
      0.005,
      -hd,
      hw,
      0.005,
      -hd,
      hw,
      0.005,
      -hd,
      hw,
      0.005,
      hd,
      hw,
      0.005,
      hd,
      -hw,
      0.005,
      hd,
      -hw,
      0.005,
      hd,
      -hw,
      0.005,
      -hd,
    );
    // Interior 1m lines aligned to integer world coordinates (identical to 2D SVG userSpaceOnUse pattern)
    for (let x = Math.ceil(-hw); x <= Math.floor(hw); x += 1) {
      if (Math.abs(x - -hw) < 1e-4 || Math.abs(x - hw) < 1e-4) continue;
      gridVerts.push(x, 0.005, -hd, x, 0.005, hd);
    }
    for (let z = Math.ceil(-hd); z <= Math.floor(hd); z += 1) {
      if (Math.abs(z - -hd) < 1e-4 || Math.abs(z - hd) < 1e-4) continue;
      gridVerts.push(-hw, 0.005, z, hw, 0.005, z);
    }
    const gridGeo = new THREE.BufferGeometry();
    gridGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(gridVerts, 3),
    );
    const gridLines = new THREE.LineSegments(
      gridGeo,
      new THREE.LineBasicMaterial({
        color: opts.isDark ? 0x94a3b8 : 0x475569,
        transparent: true,
        opacity: opts.isDark ? 0.35 : 0.32,
      }),
    );
    gridLines.userData = { isLotGrid: true };
    group.add(gridLines);
  }

  // 1c. Floor slabs from polygons (with optional holes & stairwell cutouts)
  const floorTex = getArchitecturalFloorTexture(opts.maxAnisotropy, 1, 1);
  floorTex.repeat.set(0.25, 0.25);
  const slabMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.floor),
    map: floorTex,
    roughness: 0.78,
    metalness: 0.06,
  });
  const slabSideMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.wallBody),
    roughness: 0.72,
    metalness: 0.08,
  });
  const stairHoles = opts.stairwellHoles ?? [];
  const floorPolygons = getEffectiveFloorPolygons(floor);

  for (const poly of floorPolygons) {
    if (poly.points.length < 3) continue;
    const outerPts = poly.points.map((p) => new THREE.Vector2(p.x, -p.z));
    if (THREE.ShapeUtils.isClockWise(outerPts)) {
      outerPts.reverse();
    }
    const shape = new THREE.Shape(outerPts);
    shape.closePath();

    if (poly.holes) {
      for (const holeRing of poly.holes) {
        if (holeRing.length < 3) continue;
        const holePts = holeRing.map((p) => new THREE.Vector2(p.x, -p.z));
        if (!THREE.ShapeUtils.isClockWise(holePts)) {
          holePts.reverse();
        }
        const holePath = new THREE.Path(holePts);
        holePath.closePath();
        shape.holes.push(holePath);
      }
    }

    const pushHoleRect = (pts: THREE.Vector2[]) => {
      if (!THREE.ShapeUtils.isClockWise(pts)) {
        pts.reverse();
      }
      const holePath = new THREE.Path(pts);
      holePath.closePath();
      shape.holes.push(holePath);
    };

    for (const st of stairHoles) {
      if (st.shape === "stair-u") {
        const ind = getStairIndicatorTransform(st);
        if (isPointInFloorPolygon(ind.cx, ind.cz, poly)) {
          const fx = Math.sin(ind.rotY);
          const fz = Math.cos(ind.rotY);
          const rx = Math.cos(ind.rotY);
          const rz = -Math.sin(ind.rotY);
          const hw = ind.w / 2;
          const hd = ind.d / 2;
          pushHoleRect(
            [
              [-hw, -hd],
              [hw, -hd],
              [hw, hd],
              [-hw, hd],
            ].map(([lx, lz]) => {
              const wx = ind.cx + lx * rx + lz * fx;
              const wz = ind.cz + lx * rz + lz * fz;
              return new THREE.Vector2(wx, -wz);
            }),
          );
        }
        continue;
      }

      const { flights, landings } = decomposeStairParts(st);
      const stairHw = (st.width ?? DEFAULT_STAIR_WIDTH) / 2;
      const upperFlights = flights.length > 1 ? flights.slice(1) : flights;

      for (const f of upperFlights) {
        const dx = f.x2 - f.x1;
        const dz = f.z2 - f.z1;
        const len = Math.hypot(dx, dz);
        if (len < 0.2) continue;
        if (
          !isPointInFloorPolygon((f.x1 + f.x2) / 2, (f.z1 + f.z2) / 2, poly)
        ) {
          continue;
        }
        const ux = dx / len;
        const uz = dz / len;
        const px = -uz;
        const pz = ux;
        pushHoleRect([
          new THREE.Vector2(f.x1 - px * stairHw, -(f.z1 - pz * stairHw)),
          new THREE.Vector2(f.x2 - px * stairHw, -(f.z2 - pz * stairHw)),
          new THREE.Vector2(f.x2 + px * stairHw, -(f.z2 + pz * stairHw)),
          new THREE.Vector2(f.x1 + px * stairHw, -(f.z1 + pz * stairHw)),
        ]);
      }

      for (const l of landings) {
        if (!isPointInFloorPolygon(l.cx, l.cz, poly)) continue;
        const hw = l.w / 2;
        const hd = l.d / 2;
        const rad = (-l.angleDeg * Math.PI) / 180;
        const c = Math.cos(rad);
        const s = Math.sin(rad);
        pushHoleRect(
          [
            [-hw, -hd],
            [hw, -hd],
            [hw, hd],
            [-hw, hd],
          ].map(([lx, lz]) => {
            const wx = l.cx + lx * c + lz * s;
            const wz = l.cz - lx * s + lz * c;
            return new THREE.Vector2(wx, -wz);
          }),
        );
      }
    }

    const slabGeo = new THREE.ExtrudeGeometry(shape, {
      depth: slabThickness,
      bevelEnabled: false,
    });
    slabGeo.rotateX(-Math.PI / 2);
    const polyMat = poly.color
      ? new THREE.MeshStandardMaterial({
          color: toThreeColor(poly.color),
          map: floorTex,
          roughness: 0.78,
          metalness: 0.06,
        })
      : slabMat;
    const slabMesh = new THREE.Mesh(slabGeo, [polyMat, slabSideMat]);
    slabMesh.position.set(0, -slabThickness + 0.01, 0);
    slabMesh.receiveShadow = false;
    slabMesh.userData = { floorPolygonId: poly.id, floorId: floor.id };
    group.add(slabMesh);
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

  const stairFaceMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.stairFace),
    roughness: 0.78,
    metalness: 0.06,
  });
  const stairStepLineMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.stairStepLine),
    roughness: 0.7,
    metalness: 0.08,
  });

  const wallTopMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.wallTop),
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
      addFenceSegment(group, seg, plinthMat, stairFaceMat);
    } else if (seg.kind === "glass-wall") {
      addGlassWallSegment(
        group,
        seg,
        plinthMat,
        glassMat,
        wallTopMat,
        frameMat,
        isCutawayHidden,
        upperWallMeshes,
      );
    } else {
      addCutawayWallSegment({
        parent: group,
        seg,
        plinthMat,
        upperWallMat,
        frameMat,
        topCapMat: wallTopMat,
        glassMat,
        isCutawayHidden,
        upperWallMeshes,
      });
    }
  }

  // 4. Stairs (simple wedge ramp)
  for (const stair of floor.stairs ?? []) {
    addStairGroup(
      group,
      stair,
      floor.elevationY,
      plinthMat,
      stairFaceMat,
      stairStepLineMat,
    );
  }

  // 5. Decorative structural blocks (uniform height)
  const blockBodyMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.blockBody),
    roughness: 0.65,
    metalness: 0.12,
  });
  const blockTopMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.blockTop),
    roughness: 0.65,
    metalness: 0.12,
  });
  for (const blk of floor.blocks ?? []) {
    const blkGroup = buildBlockGroupWithMaterials(
      blk,
      blockBodyMat,
      blockTopMat,
    );
    group.add(blkGroup);
  }

  // 6. Room / Area billboard labels
  if (opts.showLabels !== false) {
    for (const lbl of floor.labels ?? []) {
      group.add(buildLabelSprite(lbl, opts.isDark));
    }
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
  fg.userData = { segmentId: seg.id };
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

  // Vertical posts terminate cleanly below the top rail to avoid Z-fighting
  const postH = h - 0.08;
  const postW = t * 0.85;
  const postCount = Math.max(2, Math.ceil(length / 1.2) + 1);
  const postGeo = new THREE.BoxGeometry(postW, postH, postW);
  for (let i = 0; i < postCount; i++) {
    const px = -length / 2 + (i / (postCount - 1)) * length;
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(px, postH / 2, 0);
    post.castShadow = true;
    fg.add(post);
  }

  parent.add(fg);
}

function addGlassWallSegment(
  parent: THREE.Group,
  seg: FloorStructureSegment2D,
  plinthMat: THREE.MeshStandardMaterial,
  glassMat: THREE.MeshStandardMaterial,
  topCapMat: THREE.MeshStandardMaterial,
  frameMat: THREE.MeshStandardMaterial,
  isCutawayHidden: boolean,
  upperWallMeshes: THREE.Mesh[],
) {
  const { length, centerX, centerZ, angleY } = computeWallExtrusionMetrics(seg);
  if (length < 0.1) return;

  const wg = new THREE.Group();
  wg.userData = { segmentId: seg.id };
  wg.position.set(centerX, 0, centerZ);
  wg.rotation.y = angleY;

  const t = STANDARD_WALL_THICKNESS;
  const plinthH = 0.14;
  const upperH = STANDARD_WALL_HEIGHT - plinthH;

  const sortedOpenings = [...(seg.openings ?? [])].sort(
    (a, b) => a.offsetRatio - b.offsetRatio,
  );
  const spans: { start: number; end: number; opening?: WallOpening2D }[] = [];
  let cursor = -length / 2;

  for (const op of sortedOpenings) {
    const opWidth =
      op.width ??
      (op.kind === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH);
    const center = -length / 2 + op.offsetRatio * length;
    const opStart = Math.max(-length / 2, center - opWidth / 2);
    const opEnd = Math.min(length / 2, center + opWidth / 2);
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

  for (const sp of spans) {
    const spanW = sp.end - sp.start;
    const spanX = (sp.start + sp.end) / 2;
    if (!sp.opening) {
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(spanW, plinthH, t),
        plinthMat,
      );
      plinth.position.set(spanX, plinthH / 2, 0);
      wg.add(plinth);

      const glassPane = new THREE.Mesh(
        new THREE.BoxGeometry(spanW, upperH - 0.04, t * 0.35),
        glassMat,
      );
      glassPane.position.set(spanX, plinthH + (upperH - 0.04) / 2, 0);
      glassPane.visible = !isCutawayHidden;
      upperWallMeshes.push(glassPane);
      wg.add(glassPane);
    } else {
      const opGroup = new THREE.Group();
      opGroup.userData = { openingId: sp.opening.id, segmentId: seg.id };
      addOpeningFrame(
        opGroup,
        sp.opening.kind,
        spanW,
        spanX,
        t,
        frameMat,
        glassMat,
      );
      wg.add(opGroup);

      const headerH = STANDARD_WALL_HEIGHT - STANDARD_DOOR_HEIGHT;
      if (headerH > 0.05) {
        const headerGlass = new THREE.Mesh(
          new THREE.BoxGeometry(spanW, headerH - 0.04, t * 0.35),
          glassMat,
        );
        headerGlass.position.set(
          spanX,
          STANDARD_DOOR_HEIGHT + (headerH - 0.04) / 2,
          0,
        );
        headerGlass.visible = !isCutawayHidden;
        upperWallMeshes.push(headerGlass);
        wg.add(headerGlass);
      }
    }
  }

  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(length, 0.05, t * 0.7),
    topCapMat,
  );
  topRail.position.y = STANDARD_WALL_HEIGHT - 0.025;
  topRail.visible = !isCutawayHidden;
  upperWallMeshes.push(topRail);
  wg.add(topRail);

  parent.add(wg);
}

function addOpeningFrame(
  parent: THREE.Group,
  kind: "door" | "window",
  spanW: number,
  spanX: number,
  wallThickness: number,
  frameMat: THREE.MeshStandardMaterial,
  glassMat: THREE.MeshStandardMaterial,
) {
  const frameT = 0.06;
  const frameD = wallThickness + 0.04;
  const addBox = (
    w: number,
    bh: number,
    d: number,
    x: number,
    y: number,
    mat: THREE.MeshStandardMaterial,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, bh, d), mat);
    mesh.position.set(x, y, 0);
    parent.add(mesh);
  };

  if (kind === "door") {
    const doorH = STANDARD_DOOR_HEIGHT;
    addBox(
      frameT,
      doorH,
      frameD,
      spanX - spanW / 2 + frameT / 2,
      doorH / 2,
      frameMat,
    );
    addBox(
      frameT,
      doorH,
      frameD,
      spanX + spanW / 2 - frameT / 2,
      doorH / 2,
      frameMat,
    );
    addBox(spanW, frameT, frameD, spanX, doorH - frameT / 2, frameMat);
    return;
  }

  const sillH = STANDARD_WINDOW_SILL_HEIGHT;
  const winH = STANDARD_WINDOW_HEIGHT;
  const topY = sillH + winH;
  addBox(
    frameT,
    winH,
    frameD,
    spanX - spanW / 2 + frameT / 2,
    sillH + winH / 2,
    frameMat,
  );
  addBox(
    frameT,
    winH,
    frameD,
    spanX + spanW / 2 - frameT / 2,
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

export function buildOpeningModelOnly(
  kind: "door" | "window",
  isDark: boolean,
): THREE.Group {
  const palette = isDark ? FLOORPLAN_3D_COLORS.dark : FLOORPLAN_3D_COLORS.light;
  const frameMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.openingFrame),
    roughness: 0.45,
    metalness: 0.35,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.windowGlass),
    transparent: true,
    opacity: 0.45,
    roughness: 0.1,
    metalness: 0.15,
  });
  const width = kind === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH;
  const group = new THREE.Group();
  addOpeningFrame(
    group,
    kind,
    width,
    0,
    STANDARD_WALL_THICKNESS,
    frameMat,
    glassMat,
  );
  return group;
}

export function buildStairModelOnly(
  stair: FloorStair2D,
  floorBaseY: number,
  isDark: boolean,
): THREE.Group {
  const palette = isDark ? FLOORPLAN_3D_COLORS.dark : FLOORPLAN_3D_COLORS.light;
  const rampMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.wallBody),
    roughness: 0.72,
    metalness: 0.08,
  });
  const topFaceMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.stairFace),
    roughness: 0.78,
    metalness: 0.06,
  });
  const stepLineMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.stairStepLine),
    roughness: 0.7,
    metalness: 0.08,
  });
  const group = new THREE.Group();
  addStairGroup(group, stair, floorBaseY, rampMat, topFaceMat, stepLineMat);
  return group;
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
  wg.userData = { segmentId: seg.id };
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
    const opWidth =
      op.width ??
      (op.kind === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH);
    const center = -rawLength / 2 + op.offsetRatio * rawLength;
    const opStart = Math.max(-length / 2, center - opWidth / 2);
    const opEnd = Math.min(length / 2, center + opWidth / 2);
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
      const opGroup = new THREE.Group();
      opGroup.userData = { openingId: op.id, segmentId: seg.id };
      addOpeningFrame(opGroup, "door", spanW, spanX, t, frameMat, glassMat);
      const doorHit = new THREE.Mesh(
        new THREE.BoxGeometry(spanW, doorH, t + 0.08),
        new THREE.MeshBasicMaterial({
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      doorHit.position.set(spanX, doorH / 2, 0);
      opGroup.add(doorHit);
      wg.add(opGroup);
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
      const opGroup = new THREE.Group();
      opGroup.userData = { openingId: op.id, segmentId: seg.id };
      addOpeningFrame(opGroup, "window", spanW, spanX, t, frameMat, glassMat);
      wg.add(opGroup);
    }
  }

  // Subtle top cap on wall matching floor color
  addBox(length, 0.03, t + 0.01, 0, h + 0.015, topCapMat, true);

  parent.add(wg);
}

function addStairLeg(
  parent: THREE.Group,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  startY: number,
  endY: number,
  stairW: number,
  rampMat: THREE.MeshStandardMaterial,
  topFaceMat: THREE.MeshStandardMaterial,
  stepLineMat: THREE.MeshStandardMaterial,
  slabOnly = false,
) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  if (length < 0.2) return;

  const rise = endY - startY;
  const sg = new THREE.Group();
  sg.position.set((x1 + x2) / 2, startY, (z1 + z2) / 2);
  sg.rotation.y = -Math.atan2(dz, dx);

  const halfL = length / 2;
  const effRise = rise >= 0 ? Math.max(0.1, rise) : rise;
  const slopeLen = Math.hypot(length, effRise);
  const slopeAngle = Math.atan2(effRise, length);

  if (slabOnly) {
    const slabH = 0.14;
    const slabGeo = new THREE.BoxGeometry(slopeLen, slabH, stairW);
    const slabMesh = new THREE.Mesh(slabGeo, rampMat);
    const cosA = Math.cos(slopeAngle);
    const sinA = Math.sin(slopeAngle);
    const offset = slabH / 2 + 0.01;
    slabMesh.position.set(sinA * offset, effRise / 2 + 0.01 - cosA * offset, 0);
    slabMesh.rotation.z = slopeAngle;
    slabMesh.castShadow = false;
    slabMesh.receiveShadow = false;
    sg.add(slabMesh);
  } else {
    const shape = new THREE.Shape();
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
      depth: stairW,
      bevelEnabled: false,
    });
    rampGeo.translate(0, 0, -stairW / 2);
    const rampMesh = new THREE.Mesh(rampGeo, rampMat);
    rampMesh.castShadow = false;
    rampMesh.receiveShadow = false;
    sg.add(rampMesh);
  }

  const topFaceGeo = new THREE.BoxGeometry(slopeLen, 0.02, stairW);
  const topFaceMesh = new THREE.Mesh(topFaceGeo, topFaceMat);
  topFaceMesh.position.set(0, effRise / 2 + 0.01, 0);
  topFaceMesh.rotation.z = slopeAngle;
  topFaceMesh.castShadow = false;
  topFaceMesh.receiveShadow = false;
  sg.add(topFaceMesh);

  const stepCount = Math.max(2, Math.floor(length / 0.35));
  const stepBarGeo = new THREE.BoxGeometry(0.045, 0.012, stairW - 0.04);
  for (let i = 1; i < stepCount; i++) {
    const tRatio = i / stepCount;
    const lx = -halfL + tRatio * length;
    const ly = tRatio * effRise + 0.022;
    const bar = new THREE.Mesh(stepBarGeo, stepLineMat);
    bar.position.set(lx, ly, 0);
    bar.rotation.z = slopeAngle;
    sg.add(bar);
  }

  parent.add(sg);
}

function addStairGroup(
  parent: THREE.Group,
  stair: FloorStair2D,
  floorBaseY: number,
  rampMat: THREE.MeshStandardMaterial,
  topFaceMat: THREE.MeshStandardMaterial,
  stepLineMat: THREE.MeshStandardMaterial,
) {
  const stairW = stair.width || DEFAULT_STAIR_WIDTH;
  const startLocalY = stair.elevationStart - floorBaseY;
  const endLocalY = stair.elevationEnd - floorBaseY;
  const totalRise = endLocalY - startLocalY;
  const { flights, landings } = decomposeStairParts(stair);

  const stairContainer = new THREE.Group();
  stairContainer.userData = { stairId: stair.id };

  const isSlabOnly =
    stair.shape === "stair-u" ||
    stair.shape === "stair-l" ||
    flights.length > 1;
  for (const f of flights) {
    addStairLeg(
      stairContainer,
      f.x1,
      f.z1,
      f.x2,
      f.z2,
      startLocalY + f.startRatio * totalRise,
      startLocalY + f.endRatio * totalRise,
      stairW,
      rampMat,
      topFaceMat,
      stepLineMat,
      isSlabOnly,
    );
  }

  for (const l of landings) {
    const landingY = startLocalY + l.elevRatio * totalRise;
    const thickness = 0.16;
    const landingGrp = new THREE.Group();
    landingGrp.position.set(l.cx, landingY, l.cz);
    landingGrp.rotation.y = l.angleY;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(l.w, thickness, l.d),
      rampMat,
    );
    body.position.set(0, -thickness / 2, 0);
    landingGrp.add(body);

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(l.w, 0.02, l.d),
      topFaceMat,
    );
    cap.position.set(0, 0.01, 0);
    landingGrp.add(cap);

    stairContainer.add(landingGrp);
  }

  parent.add(stairContainer);
}

function buildBlockGroupWithMaterials(
  block: FloorDecorativeBlock2D,
  bodyMat: THREE.MeshStandardMaterial,
  topMat: THREE.MeshStandardMaterial,
): THREE.Group {
  const grp = new THREE.Group();
  grp.userData = { blockId: block.id };
  grp.position.set(block.x, block.elevation ?? 0, block.z);
  grp.rotation.y = block.rotationY;

  const h = Math.max(0.2, block.height ?? STANDARD_DECORATIVE_BLOCK_HEIGHT);
  const w = Math.max(0.3, block.width);
  const d = Math.max(0.3, block.depth);

  if (block.kind === "block-cube") {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, Math.max(0.1, h - 0.04), d),
      bodyMat,
    );
    body.position.set(0, (h - 0.04) / 2, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), topMat);
    cap.position.set(0, h - 0.02, 0);
    cap.castShadow = true;
    grp.add(body, cap);
  } else if (block.kind === "block-cylinder") {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, Math.max(0.1, h - 0.04), 24),
      bodyMat,
    );
    body.scale.set(w, 1, d);
    body.position.set(0, (h - 0.04) / 2, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, 0.04, 24),
      topMat,
    );
    cap.scale.set(w, 1, d);
    cap.position.set(0, h - 0.02, 0);
    cap.castShadow = true;
    grp.add(body, cap);
  } else if (block.kind === "block-ramp") {
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, 0);
    shape.lineTo(w / 2, 0);
    shape.lineTo(w / 2, h);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: false,
    });
    geo.translate(0, 0, -d / 2);
    const wedge = new THREE.Mesh(geo, bodyMat);
    wedge.castShadow = true;
    wedge.receiveShadow = true;
    grp.add(wedge);

    const slopeLen = Math.hypot(w, h);
    const slopeAngle = Math.atan2(h, w);
    const topSlope = new THREE.Mesh(
      new THREE.BoxGeometry(slopeLen, 0.025, d),
      topMat,
    );
    topSlope.position.set(0, h / 2 + 0.01, 0);
    topSlope.rotation.z = slopeAngle;
    grp.add(topSlope);
  } else if (block.kind === "block-prism") {
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, -d / 2);
    shape.lineTo(w / 2, -d / 2);
    shape.lineTo(0, d / 2);
    shape.closePath();
    const bodyH = Math.max(0.1, h - 0.04);
    const bodyGeo = new THREE.ExtrudeGeometry(shape, {
      depth: bodyH,
      bevelEnabled: false,
    });
    bodyGeo.rotateX(Math.PI / 2);
    bodyGeo.translate(0, bodyH, 0);
    const mesh = new THREE.Mesh(bodyGeo, bodyMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const capGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: false,
    });
    capGeo.rotateX(Math.PI / 2);
    capGeo.translate(0, h, 0);
    const cap = new THREE.Mesh(capGeo, topMat);
    cap.castShadow = true;
    grp.add(mesh, cap);
  }

  return grp;
}

export function buildBlockModelOnly(
  block: FloorDecorativeBlock2D,
  isDark: boolean,
): THREE.Group {
  const palette = isDark ? FLOORPLAN_3D_COLORS.dark : FLOORPLAN_3D_COLORS.light;
  const bodyMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.blockBody),
    roughness: 0.65,
    metalness: 0.12,
  });
  const topMat = new THREE.MeshStandardMaterial({
    color: toThreeColor(palette.blockTop),
    roughness: 0.65,
    metalness: 0.12,
  });
  return buildBlockGroupWithMaterials(block, bodyMat, topMat);
}
