// src/design-system/components/floorplan/utils/floorplan-3d-object.utils.ts

import {
  STANDARD_FLOOR_OBJECT_HEIGHT,
  STATUS_COLORS_HEX,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import { OBJECT_BUILDER_REGISTRY } from "@/design-system/components/floorplan/objects/object-registry";
import type {
  FloorplanObjectBuildProps,
  FloorplanObjectTemplate,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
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
    isGhostValid = true,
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
  };

  let visual: THREE.Object3D;
  if (template.renderObject3D) {
    visual = template.renderObject3D(object, template, buildProps);
  } else {
    const builder = OBJECT_BUILDER_REGISTRY[template.type];
    visual = builder
      ? builder(buildProps)
      : buildFallbackBox(template, statusColor);
  }

  if (isGhost) {
    const tint = isGhostValid ? 0x22c55e : 0xef4444;
    visual.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
        mat.transparent = true;
        mat.opacity = 0.55;
        mat.emissive = new THREE.Color(tint);
        mat.emissiveIntensity = isGhostValid ? 0.25 : 0.65;
        mesh.material = mat;
        mesh.castShadow = false;
      }
    });
  }

  group.add(visual);

  const isCeiling = template.mountSurface === "ceiling";

  // Subtle ground shadow for floor-standing objects
  if (!isGhost && template.mountSurface === "floor") {
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.48, 20),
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

  // Selection ring
  if (isSelected || isGhost) {
    const ringColor = isGhost ? (isGhostValid ? 0x22c55e : 0xef4444) : 0xea580c;
    const selRing = new THREE.Mesh(
      new THREE.RingGeometry(0.44, 0.56, 28),
      new THREE.MeshBasicMaterial({
        color: ringColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92,
        depthTest: false,
      }),
    );
    selRing.rotation.x = -Math.PI / 2;
    selRing.position.y = isCeiling ? -0.32 : 0.03;
    selRing.renderOrder = 20;
    group.add(selRing);
  }

  // Invisible hitbox for reliable clicking & dragging
  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 1.1, 12),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.y = isCeiling ? -0.25 : 0.45;
  hitMesh.userData = { objectId: object.id, isObjectHitbox: true };
  group.add(hitMesh);

  return { group, hitMesh };
}
