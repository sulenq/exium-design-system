// src/design-system/components/floorplan/utils/floorplan-3d-object.utils.ts

import {
  STANDARD_FLOOR_OBJECT_HEIGHT,
  STATUS_COLORS_HEX,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import { FLOORPLAN_OBJECT_BUILDERS } from "@/design-system/components/floorplan/constants/floorplan.objects.constants";
import type {
  FloorplanObjectBuildProps,
  FloorplanObjectTemplate,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { applyGhostMaterial } from "@/design-system/components/floorplan/utils/floorplan.3d-ghost.utils";
import * as THREE from "three";

let cachedShadowTex: THREE.CanvasTexture | null = null;

function getContactShadowTexture(): THREE.CanvasTexture {
  if (cachedShadowTex) return cachedShadowTex;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      4,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, "rgba(15, 23, 42, 0.45)");
    grad.addColorStop(0.65, "rgba(15, 23, 42, 0.16)");
    grad.addColorStop(1, "rgba(15, 23, 42, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  cachedShadowTex = tex;
  return tex;
}

function buildFallbackBox(
  template: FloorplanObjectTemplate,
  statusColor: number,
): THREE.Group {
  const g = new THREE.Group();
  const w = template.defaultSize?.width ?? 0.5;
  const h = template.defaultSize?.height ?? STANDARD_FLOOR_OBJECT_HEIGHT;
  const d = template.defaultSize?.depth ?? 0.5;
  const mat = new THREE.MeshStandardMaterial({
    color: template.color ? new THREE.Color(template.color) : statusColor,
    roughness: 0.45,
    metalness: 0.15,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.y = template.mountSurface === "ceiling" ? -h / 2 : h / 2;
  mesh.castShadow = true;
  g.add(mesh);
  return g;
}

/**
 * Wraps a modular 1-file object builder with contact shadow, selection ring,
 * hitbox collider, and optional translucent ghost tint.
 */
export function getObjectIndicatorTransform(params: {
  x: number;
  z: number;
  elevationY: number;
  rotationY?: number;
  footprint?: { w: number; d: number } | null;
  template?: Pick<
    FloorplanObjectTemplate,
    "defaultSize" | "showDirectionArrow"
  >;
  showArrow?: boolean;
}): {
  x: number;
  y: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  showArrow: boolean;
} {
  const {
    x,
    z,
    elevationY,
    rotationY = 0,
    footprint,
    template,
    showArrow,
  } = params;
  return {
    x,
    y: elevationY + 0.025,
    z,
    rotY: rotationY,
    w: footprint?.w ?? (template?.defaultSize?.width ?? 0.6) + 0.16,
    d: footprint?.d ?? (template?.defaultSize?.depth ?? 0.6) + 0.16,
    showArrow: showArrow ?? template?.showDirectionArrow ?? true,
  };
}

export function buildPlacedObjectGroup(params: {
  object: PlacedFloorplanObject;
  template: FloorplanObjectTemplate;
  isSelected: boolean;
  isGhost?: boolean;
  isGhostValid?: boolean;
  isDark: boolean;
}): {
  group: THREE.Group;
  hitMesh: THREE.Mesh;
} {
  const {
    object,
    template,
    isSelected,
    isGhost = false,
    isGhostValid: _isGhostValid = true,
    isDark,
  } = params;

  const group = new THREE.Group();
  group.name = `obj_${object.id}`;
  group.userData = { objectId: object.id, floorId: object.floorId };

  const statusHex = STATUS_COLORS_HEX[object.status ?? "normal"];
  const statusColor = new THREE.Color(statusHex).getHex();

  const buildProps: FloorplanObjectBuildProps = {
    statusColor,
    isSelected,
    isGhost,
    isDark,
    occupied: object.occupied,
    meta: object.meta,
  };

  let visual: THREE.Object3D;
  if (template.renderObject3D) {
    visual = template.renderObject3D(object, template, buildProps);
  } else {
    const builder = FLOORPLAN_OBJECT_BUILDERS[template.type];
    visual = builder
      ? builder(buildProps)
      : buildFallbackBox(template, statusColor);
  }

  if (isGhost) {
    applyGhostMaterial(visual, {
      opacity: 0.55,
    });
  }

  group.add(visual);

  const bounds = new THREE.Box3().setFromObject(visual);
  const measuredSize = new THREE.Vector3();
  const measuredCenter = new THREE.Vector3();
  const hasBounds = !bounds.isEmpty();
  if (hasBounds) {
    bounds.getSize(measuredSize);
    bounds.getCenter(measuredCenter);
  }
  const footprintW = Math.max(
    0.3,
    measuredSize.x > 0.05
      ? measuredSize.x
      : (template.defaultSize?.width ?? 0.6),
  );
  const footprintD = Math.max(
    0.3,
    measuredSize.z > 0.05
      ? measuredSize.z
      : (template.defaultSize?.depth ?? 0.6),
  );
  const footprintH = Math.max(
    0.3,
    measuredSize.y > 0.05
      ? measuredSize.y
      : (template.defaultSize?.height ?? 0.9),
  );
  group.userData.footprint = {
    w: Number((footprintW + 0.16).toFixed(3)),
    d: Number((footprintD + 0.16).toFixed(3)),
  };

  const isCeiling = template.mountSurface === "ceiling";

  // Subtle ground shadow for floor-standing objects
  if (!isGhost && template.mountSurface === "floor") {
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(
        Math.max(0.45, Math.max(footprintW, footprintD) * 0.55),
        20,
      ),
      new THREE.MeshBasicMaterial({
        map: getContactShadowTexture(),
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.015;
    group.add(shadow);
  }

  // Selection ring removed in favor of Sims 4-style floor indicator

  // Invisible hitbox for reliable clicking & dragging
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(
      Math.max(0.55, footprintW),
      Math.max(0.6, footprintH),
      Math.max(0.55, footprintD),
    ),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.set(
    hasBounds ? measuredCenter.x : 0,
    hasBounds ? measuredCenter.y : isCeiling ? -0.25 : 0.45,
    hasBounds ? measuredCenter.z : 0,
  );
  hitMesh.userData = { objectId: object.id, isObjectHitbox: true };
  group.add(hitMesh);

  return { group, hitMesh };
}
