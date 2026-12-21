// src/design-system/components/floorplan/utils/floorplan-3d-ghost.utils.ts

import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  STANDARD_FENCE_HEIGHT,
  STANDARD_FENCE_THICKNESS,
  STANDARD_WALL_HEIGHT,
  STANDARD_WALL_THICKNESS,
  STRUCTURE_GRID_SNAP_STEP,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import { validateOpeningPlacement } from "@/design-system/components/floorplan/utils/floorplan.geometry.utils";
import type {
  EyedropperStairTemplate,
  FloorDecorativeBlock2D,
  FloorPlanData,
  FloorRoomLabel2D,
  FloorStair2D,
  Floorplan2DTool,
  SelectedStructureItem,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  buildBlockModelOnly,
  buildOpeningModelOnly,
  buildStairModelOnly,
} from "@/design-system/components/floorplan/models/structures/floorplan.structure-3d.model";
import {
  LABEL_SPRITE_ELEVATION_OFFSET,
  buildLabelSprite,
} from "@/design-system/components/floorplan/utils/floorplan.3d-label.utils";
import {
  createDefaultStair,
  createStairFromTemplate,
  getStairIndicatorTransform,
} from "@/design-system/components/floorplan/utils/floorplan.stair-3d.utils";
import {
  createDefaultBlock,
  getBlockIndicatorTransform,
  getLabelIndicatorTransform,
  resolveWallSnap,
  snapBlockToLotAndGrid,
  toolToBlockKind,
  toolToStairShape,
} from "@/design-system/components/floorplan/utils/floorplan.structure-actions.utils";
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

export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === "function") {
      geometries.add(mesh.geometry);
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        for (const m of mesh.material) {
          materials.add(m);
        }
      } else {
        materials.add(mesh.material);
      }
    }
  });

  for (const geo of geometries) {
    geo.dispose();
  }
  for (const mat of materials) {
    mat.dispose();
  }
}

export function clearGroupChildren(group: THREE.Group): void {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    disposeObject3D(child);
  }
}

export function setStructureItemVisible(
  structureRoot: THREE.Object3D,
  key: "stairId" | "openingId" | "blockId" | "labelId",
  id: string,
  visible: boolean,
): void {
  structureRoot.traverse((child) => {
    if (child.userData?.[key] === id) {
      child.visible = visible;
    }
  });
}

function isObjectChainVisible(
  obj: THREE.Object3D,
  stopAt: THREE.Object3D,
): boolean {
  let cur: THREE.Object3D | null = obj;
  while (cur && cur !== stopAt) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

export function raycastWallPointFromMeshes(
  raycaster: THREE.Raycaster,
  structureRoot: THREE.Object3D,
  floor: FloorPlanData,
): { x: number; z: number; segId: string } | null {
  const activeFloorGroup = structureRoot.children.find(
    (c) => c.userData?.floorId === floor.id,
  );
  if (!activeFloorGroup) return null;

  const hits = raycaster.intersectObjects(activeFloorGroup.children, true);
  for (const hit of hits) {
    if (!isObjectChainVisible(hit.object, activeFloorGroup)) continue;
    let cur: THREE.Object3D | null = hit.object;
    while (cur && cur !== activeFloorGroup) {
      if (cur.userData?.segmentId) {
        const segId = cur.userData.segmentId as string;
        const seg = floor.segments.find((s) => s.id === segId);
        if (seg?.kind === "wall") {
          return { x: hit.point.x, z: hit.point.z, segId };
        }
        break;
      }
      cur = cur.parent;
    }
  }
  return null;
}

export function raycastStructureFromMeshes(
  raycaster: THREE.Raycaster,
  structureRoot: THREE.Object3D,
  activeFloorId: string,
): SelectedStructureItem | null {
  const activeFloorGroup = structureRoot.children.find(
    (c) => c.userData?.floorId === activeFloorId,
  );
  if (!activeFloorGroup) return null;

  const hits = raycaster.intersectObjects(activeFloorGroup.children, true);
  for (const hit of hits) {
    let cur: THREE.Object3D | null = hit.object;
    while (cur && cur !== activeFloorGroup) {
      if (cur.userData?.openingId && cur.userData?.segmentId) {
        return {
          kind: "opening",
          id: cur.userData.openingId as string,
          parentId: cur.userData.segmentId as string,
        };
      }
      if (cur.userData?.stairId) {
        return { kind: "stair", id: cur.userData.stairId as string };
      }
      if (cur.userData?.blockId) {
        return { kind: "block", id: cur.userData.blockId as string };
      }
      if (cur.userData?.labelId) {
        return { kind: "label", id: cur.userData.labelId as string };
      }
      if (cur.userData?.segmentId) {
        return { kind: "segment", id: cur.userData.segmentId as string };
      }
      cur = cur.parent;
    }
  }
  return null;
}

export function buildSegmentDrawGhostGroup(params: {
  kind: "wall" | "fence" | "glass-wall";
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
  const squareMesh = new THREE.Mesh(buildIndicatorSquareGeo(0.92, 0.92), mat);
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
    showArrow?: boolean;
  },
): void {
  const w = opts.w ?? 0.92;
  const d = opts.d ?? 0.92;
  const showArrow = opts.showArrow ?? true;
  indicator.visible = true;
  indicator.position.set(opts.x, opts.y, opts.z);
  indicator.rotation.y = opts.rotY;

  const caret = indicator.getObjectByName("indicator-caret") as
    | THREE.Mesh
    | undefined;
  if (caret) {
    caret.visible = showArrow;
    caret.position.z = d / 2;
  }

  if (
    Math.abs((indicator.userData.lastW as number) - w) > 0.01 ||
    Math.abs((indicator.userData.lastD as number) - d) > 0.01
  ) {
    const sq = indicator.getObjectByName("indicator-square") as
      | THREE.Mesh
      | undefined;
    if (sq) {
      sq.geometry.dispose();
      sq.geometry = buildIndicatorSquareGeo(w, d);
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
  preferredSegId?: string;
  isDark: boolean;
  blockTemplate?: Partial<
    Pick<
      FloorDecorativeBlock2D,
      "width" | "depth" | "height" | "elevation" | "rotationY"
    >
  > | null;
  openingWidth?: number;
  stairTemplate?: EyedropperStairTemplate | null;
  snapEnabled?: boolean;
}): {
  group: THREE.Group;
  indicator?: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    w: number;
    d: number;
    showArrow?: boolean;
  };
} | null {
  const {
    tool,
    floor,
    x,
    z,
    rawX,
    rawZ,
    preferredSegId,
    isDark,
    blockTemplate,
    openingWidth,
    stairTemplate,
    snapEnabled = true,
  } = params;
  const elev = floor.elevationY;

  if (tool === "wall" || tool === "fence" || tool === "glass-wall") {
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
    const defaultW =
      tool === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH;
    const w = openingWidth ?? defaultW;
    const snap = resolveWallSnap(floor, rawX, rawZ, 0.6, preferredSegId, {
      openingWidth: w,
      disableSnap: !snapEnabled,
    });
    const seg = snap ? floor.segments.find((s) => s.id === snap.segId) : null;
    const valid = Boolean(
      snap && seg && validateOpeningPlacement(seg, snap.offsetRatio, w).valid,
    );
    const model = buildOpeningModelOnly(tool, isDark);
    const px = snap ? snap.x : rawX;
    const pz = snap ? snap.z : rawZ;
    const rotY = snap ? snap.rotY : 0;
    model.position.set(px, elev, pz);
    model.rotation.y = rotY;
    model.scale.x = w / defaultW;
    applyGhostMaterial(model, {
      opacity: 0.6,
      tintHex: valid ? undefined : 0xef4444,
    });
    return {
      group: model,
      indicator: {
        x: px,
        y: elev + 0.025,
        z: pz,
        rotY,
        w,
        d: STANDARD_WALL_THICKNESS + 0.16,
        showArrow: false,
      },
    };
  }

  const shape = toolToStairShape(tool);
  if (shape) {
    const sx = snapEnabled ? x : rawX;
    const sz = snapEnabled ? z : rawZ;
    const previewStair =
      stairTemplate && stairTemplate.shape === shape
        ? createStairFromTemplate(stairTemplate, sx, sz, elev, !snapEnabled)
        : createDefaultStair(shape, sx, sz, elev, elev + 3.0, !snapEnabled);
    return buildStairDragGhostGroup(previewStair, isDark);
  }

  const blockKind = toolToBlockKind(tool);
  if (blockKind) {
    const previewBlock: FloorDecorativeBlock2D = {
      ...createDefaultBlock(blockKind, x, z),
      ...(blockTemplate ?? {}),
      kind: blockKind,
    };
    const snappedPos = snapBlockToLotAndGrid(
      previewBlock,
      rawX,
      rawZ,
      floor.width,
      floor.depth,
      snapEnabled ? STRUCTURE_GRID_SNAP_STEP : 0,
    );
    previewBlock.x = snappedPos.x;
    previewBlock.z = snappedPos.z;
    const model = buildBlockModelOnly(previewBlock, isDark);
    model.position.set(
      previewBlock.x,
      elev + (previewBlock.elevation ?? 0),
      previewBlock.z,
    );
    applyGhostMaterial(model, { opacity: 0.6 });
    return {
      group: model,
      indicator: getBlockIndicatorTransform(previewBlock, elev),
    };
  }

  if (tool === "label") {
    const previewLabel: FloorRoomLabel2D = {
      id: "ghost-label",
      text: "Area",
      x,
      z,
    };
    const sprite = buildLabelSprite(previewLabel, isDark, {
      opacity: 0.72,
      yOffset: elev + LABEL_SPRITE_ELEVATION_OFFSET,
    });
    const grp = new THREE.Group();
    grp.add(sprite);
    return {
      group: grp,
      indicator: getLabelIndicatorTransform(previewLabel, elev),
    };
  }

  return null;
}

export function buildLabelDragGhostGroup(
  label: FloorRoomLabel2D,
  elevationY: number,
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
    showArrow: boolean;
  };
} {
  const sprite = buildLabelSprite(label, isDark, {
    opacity: 0.72,
    yOffset: elevationY + LABEL_SPRITE_ELEVATION_OFFSET,
  });
  const grp = new THREE.Group();
  grp.add(sprite);
  return {
    group: grp,
    indicator: getLabelIndicatorTransform(label, elevationY),
  };
}

export function buildBlockDragGhostGroup(
  block: FloorDecorativeBlock2D,
  elevationY: number,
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
    showArrow: boolean;
  };
} {
  const model = buildBlockModelOnly(block, isDark);
  model.position.set(block.x, elevationY + (block.elevation ?? 0), block.z);
  applyGhostMaterial(model, { opacity: 0.6 });
  return {
    group: model,
    indicator: getBlockIndicatorTransform(block, elevationY),
  };
}

export function buildOpeningDragGhostGroup(params: {
  kind: "door" | "window";
  x: number;
  elevationY: number;
  z: number;
  rotY: number;
  width?: number;
  isDark: boolean;
}): {
  group: THREE.Group;
  indicator: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    w: number;
    d: number;
    showArrow: boolean;
  };
} {
  const { kind, x, elevationY, z, rotY, width, isDark } = params;
  const defaultWidth =
    kind === "door" ? DEFAULT_DOOR_WIDTH : DEFAULT_WINDOW_WIDTH;
  const openingWidth = width ?? defaultWidth;
  const model = buildOpeningModelOnly(kind, isDark);
  model.position.set(x, elevationY, z);
  model.rotation.y = rotY;
  model.scale.x = openingWidth / defaultWidth;
  applyGhostMaterial(model, { opacity: 0.6 });
  return {
    group: model,
    indicator: {
      x,
      y: elevationY + 0.025,
      z,
      rotY,
      w: openingWidth,
      d: STANDARD_WALL_THICKNESS + 0.16,
      showArrow: false,
    },
  };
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
