// src/design-system/components/floorplan/models/objects/hydrant.object.ts

import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

/**
 * Hydrant Box — wall-mounted; face (+Z) has the dark inspection glass & hose reel.
 */
export function buildHydrantObject(
  props: FloorplanObjectBuildProps,
): THREE.Group {
  const g = new THREE.Group();
  const { redBody, statusAccent } =
    createStandardObjectPalette(props.statusColor);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.85, 0.28),
    redBody,
  );
  box.position.y = 0.425;
  box.castShadow = true;

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.91, 0.05),
    redBody,
  );
  frame.position.set(0, 0.425, 0.13);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.42),
    new THREE.MeshStandardMaterial({
      color: 0x7f1d1d,
      roughness: 0.15,
      metalness: 0.65,
    }),
  );
  glass.position.set(0, 0.425, 0.16);

  const topBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.05, 0.05),
    statusAccent,
  );
  topBar.position.set(0, 0.9, 0.1);

  g.add(box, frame, glass, topBar);
  return g;
}
