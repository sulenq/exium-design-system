// src/design-system/components/floorplan/utils/floorplan-3d-ghost.utils.ts

import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  STANDARD_FENCE_HEIGHT,
  STANDARD_FENCE_THICKNESS,
  STANDARD_WALL_HEIGHT,
  STANDARD_WALL_THICKNESS,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorPlanData,
  FloorStair2D,
  Floorplan2DTool,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  buildOpeningModelOnly,
  buildStairModelOnly,
} from "@/design-system/components/floorplan/utils/floorplan-3d-structure.utils";
import {
  createDefaultStair,
  getStairIndicatorTransform,
} from "@/design-system/components/floorplan/utils/floorplan-stair-3d.utils";
import {
  resolveWallSnap,
  toolToStairShape,
} from "@/design-system/components/floorplan/utils/floorplan-structure-actions.utils";
import * as THREE from "three";

/** Apply semi-transparent ghost styling to all meshes under a 3D group (shared by objects & structures). */
export function applyGhostMaterial(
  root: THREE.Object3D,
  opts?: {
    opacity?: number;
    tintHex?: number;
    emissiveIntensity?: number;
    renderOrder?: number;
  },
): void {
  const opacity = opts?.opacity ?? 0.55;
  const tintHex = opts?.tintHex;
  const emissiveIntensity = opts?.emissiveIntensity ?? 0.35;
  const renderOrder = opts?.renderOrder ?? 20;

  root.traverse((child) => {
    if (!(child as THREE.Mesh).isMesh) return;
    const mesh = child as THREE.Mesh;
    mesh.renderOrder = renderOrder;
    mesh.castShadow = false;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const cloned = mats.map((m) => {
      const next = (m as THREE.MeshStandardMaterial).clone();
      next.transparent = true;
      next.opacity = opacity;
      next.depthWrite = false;
      if (tintHex !== undefined) {
        next.emissive = new THREE.Color(tintHex);
        next.emissiveIntensity = emissiveIntensity;
      }
      return next;
    });
    mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
  });
}

export function clearGroupChildren(group: THREE.Group): void {
  while (group.children.length > 0) {
    group.remove(group.children[0]);
  }
}

export function buildSegmentDrawGhostGroup(params: {
  kind: "wall" | "fence";
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  elevationY: number;
}): THREE.Group {
  const { kind, x1, z1, x2, z2, elevationY } = params;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const valid = len >= 0.5;
  const color = valid ? 0x22c55e : 0xef4444;
  const h = kind === "fence" ? STANDARD_FENCE_HEIGHT : STANDARD_WALL_HEIGHT;
  const thick =
    kind === "fence" ? STANDARD_FENCE_THICKNESS : STANDARD_WALL_THICKNESS;

  const grp = new THREE.Group();
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(Math.max(0.2, len), h, thick),
    new THREE.MeshStandardMaterial({
      color,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    }),
  );
  mesh.position.set((x1 + x2) / 2, elevationY + h / 2, (z1 + z2) / 2);
  mesh.rotation.y = -Math.atan2(dz, dx);
  grp.add(mesh);

  const lineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(x1, elevationY + 0.04, z1),
    new THREE.Vector3(x2, elevationY + 0.04, z2),
  ]);
  grp.add(new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color })));
  return grp;
}

function buildIndicatorSquareGeo(w: number, d: number): THREE.ShapeGeometry {
  const hw = w / 2;
  const hd = d / 2;
  const stroke = 0.08;
  const outer = new THREE.Shape();
  outer.moveTo(-hw, -hd);
  outer.lineTo(hw, -hd);
  outer.lineTo(hw, hd);
  outer.lineTo(-hw, hd);
  outer.closePath();

  const ihw = Math.max(0.05, hw - stroke);
  const ihd = Math.max(0.05, hd - stroke);
  const hole = new THREE.Path();
  hole.moveTo(-ihw, -ihd);
  hole.lineTo(ihw, -ihd);
  hole.lineTo(ihw, ihd);
  hole.lineTo(-ihw, ihd);
  hole.closePath();
  outer.holes.push(hole);

  const geo = new THREE.ShapeGeometry(outer);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export function createFloorDragIndicator(): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    depthTest: false,
    depthWrite: false,
  });
  const squareMesh = new THREE.Mesh(
    buildIndicatorSquareGeo(0.92, 0.92),
    mat,
  );
  squareMesh.name = "indicator-square";
  squareMesh.renderOrder = 999;

  const caretShape = new THREE.Shape();
  caretShape.moveTo(0, 0.32);
  caretShape.lineTo(-0.16, 0.08);
  caretShape.lineTo(0.16, 0.08);
  caretShape.closePath();
  const caretGeo = new THREE.ShapeGeometry(caretShape);
  caretGeo.rotateX(Math.PI / 2);
  const caretMesh = new THREE.Mesh(caretGeo, mat);
  caretMesh.name = "indicator-caret";
  caretMesh.position.z = 0.46;
  caretMesh.renderOrder = 999;

  group.userData = { lastW: 0.92, lastD: 0.92 };
  group.add(squareMesh, caretMesh);
  group.visible = false;
  return group;
}

export function updateFloorDragIndicator(
  indicator: THREE.Group,
  opts: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    w?: number;
    d?: number;
  },
): void {
  const w = opts.w ?? 0.92;
  const d = opts.d ?? 0.92;
  indicator.visible = true;
  indicator.position.set(opts.x, opts.y, opts.z);
  indicator.rotation.y = opts.rotY;

  if (
    Math.abs((indicator.userData.lastW as number) - w) > 0.01 ||
    Math.abs((indicator.userData.lastD as number) - d) > 0.01
  ) {
    const sq = indicator.getObjectByName("indicator-square") as
      | THREE.Mesh
      | undefined;
    const caret = indicator.getObjectByName("indicator-caret") as
      | THREE.Mesh
      | undefined;
    if (sq) {
      sq.geometry.dispose();
      sq.geometry = buildIndicatorSquareGeo(w, d);
    }
    if (caret) {
      caret.position.z = d / 2;
    }
    indicator.userData.lastW = w;
    indicator.userData.lastD = d;
  }
}

export function buildStructureHoverGhostGroup(params: {
  tool: Floorplan2DTool;
  floor: FloorPlanData;
  x: number;
  z: number;
  rawX: number;
  rawZ: number;
  isDark: boolean;
}): {
  group: THREE.Group;
  indicator?: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    w: number;
    d: number;
  };
} | null {
  const { tool, floor, x, z, rawX, rawZ, isDark } = params;
  const elev = floor.elevationY;

  if (tool === "wall" || tool === "fence") {
    const h = tool === "fence" ? STANDARD_FENCE_HEIGHT : STANDARD_WALL_HEIGHT;
    const grp = new THREE.Group();
    const dot = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, h, 0.24),
      new THREE.MeshStandardMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    dot.position.set(x, elev + h / 2, z);
    grp.add(dot);
    return { group: grp };
  }

  if (tool === "door" || tool === "window") {
    const snap = resolveWallSnap(floor, rawX, rawZ);
    const model = buildOpeningModelOnly(tool, isDark);
    const px = snap ? snap.x : rawX;
    const pz = snap ? snap.z : rawZ;
    const rotY = snap ? snap.rotY : 0;
    model.position.set(px, elev, pz);
    model.rotation.y = rotY;
    applyGhostMaterial(model, { opacity: 0.6 });
    return {
      group: model,
      indicator: {
        x: px,
        y: elev + 0.025,
        z: pz,
        rotY,
        w: tool === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH,
        d: STANDARD_WALL_THICKNESS + 0.16,
      },
    };
  }

  const shape = toolToStairShape(tool);
  if (shape) {
    const previewStair = createDefaultStair(shape, x, z, elev, elev + 3.0);
    return buildStairDragGhostGroup(previewStair, isDark);
  }

  return null;
}

export function buildStairDragGhostGroup(
  stair: FloorStair2D,
  isDark: boolean,
): {
  group: THREE.Group;
  indicator: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    w: number;
    d: number;
  };
} {
  const model = buildStairModelOnly(stair, 0, isDark);
  applyGhostMaterial(model, { opacity: 0.6 });
  const ind = getStairIndicatorTransform(stair);
  return {
    group: model,
    indicator: {
      x: ind.cx,
      y: stair.elevationStart + 0.025,
      z: ind.cz,
      rotY: ind.rotY,
      w: ind.w,
      d: ind.d,
    },
  };
}
