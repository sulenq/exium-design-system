// src/design-system/components/floorplan/utils/floorplan-3d-ghost.utils.ts

import {
  STANDARD_FENCE_HEIGHT,
  STANDARD_FENCE_THICKNESS,
  STANDARD_WALL_HEIGHT,
  STANDARD_WALL_THICKNESS,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import type {
  FloorPlanData,
  FloorStairShape,
  Floorplan2DTool,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  buildOpeningModelOnly,
  buildStairModelOnly,
} from "@/design-system/components/floorplan/utils/floorplan-3d-structure.utils";
import { createDefaultStair } from "@/design-system/components/floorplan/utils/floorplan-stair-3d.utils";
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

export function resolveNearestWallSnap(
  floor: FloorPlanData,
  rawX: number,
  rawZ: number,
  maxDist = 0.6,
): {
  segId: string;
  x: number;
  z: number;
  rotY: number;
  offsetRatio: number;
} | null {
  let best: {
    segId: string;
    x: number;
    z: number;
    rotY: number;
    offsetRatio: number;
  } | null = null;
  let bestDist = maxDist;

  for (const seg of floor.segments) {
    if (seg.kind !== "wall") continue;
    const dx = seg.x2 - seg.x1;
    const dz = seg.z2 - seg.z1;
    const lenSq = dx * dx + dz * dz;
    if (lenSq < 0.01) continue;

    const tRatio = Math.max(
      0.1,
      Math.min(0.9, ((rawX - seg.x1) * dx + (rawZ - seg.z1) * dz) / lenSq),
    );
    const px = seg.x1 + dx * tRatio;
    const pz = seg.z1 + dz * tRatio;
    const d = Math.hypot(rawX - px, rawZ - pz);
    if (d < bestDist) {
      bestDist = d;
      best = {
        segId: seg.id,
        x: px,
        z: pz,
        rotY: -Math.atan2(dz, dx),
        offsetRatio: Number(tRatio.toFixed(3)),
      };
    }
  }
  return best;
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

export function buildStructureHoverGhostGroup(params: {
  tool: Floorplan2DTool;
  floor: FloorPlanData;
  x: number;
  z: number;
  rawX: number;
  rawZ: number;
  isDark: boolean;
}): THREE.Group | null {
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
    return grp;
  }

  if (tool === "door" || tool === "window") {
    const snap = resolveNearestWallSnap(floor, rawX, rawZ);
    const model = buildOpeningModelOnly(tool, isDark);
    model.position.set(snap ? snap.x : rawX, elev, snap ? snap.z : rawZ);
    model.rotation.y = snap ? snap.rotY : 0;
    applyGhostMaterial(model, { opacity: 0.6 });
    return model;
  }

  if (tool === "stair" || tool === "stair-l" || tool === "stair-u") {
    const shape: FloorStairShape =
      tool === "stair-l"
        ? "l-shape"
        : tool === "stair-u"
          ? "u-shape"
          : "straight";
    const previewStair = createDefaultStair(shape, x, z, elev, elev + 3.0);
    const model = buildStairModelOnly(previewStair, 0, isDark);
    applyGhostMaterial(model, { opacity: 0.6 });
    return model;
  }

  return null;
}

