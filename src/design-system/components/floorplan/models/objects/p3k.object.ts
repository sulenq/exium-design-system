// src/design-system/components/floorplan/models/objects/p3k.object.ts

import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

/**
 * P3K (First Aid Kit) — floor or wall mounted; face (+Z) has the green cross & handle.
 */
export function buildP3kObject(props: FloorplanObjectBuildProps): THREE.Group {
  const g = new THREE.Group();
  const { darkMatte, brushedMetal, whiteEnamel, emeraldMat } =
    createStandardObjectPalette(props.statusColor);

  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.28, 0.16),
    darkMatte,
  );
  stand.position.y = 0.14;

  const cabinet = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.5, 0.24),
    whiteEnamel,
  );
  cabinet.position.y = 0.52;
  cabinet.castShadow = true;

  const crossV = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.24, 0.04),
    emeraldMat,
  );
  crossV.position.set(0, 0.52, 0.12);

  const crossH = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.08, 0.04),
    emeraldMat,
  );
  crossH.position.set(0, 0.52, 0.12);

  const handle = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.12, 0.04),
    brushedMetal,
  );
  handle.position.set(0.22, 0.52, 0.13);

  g.add(stand, cabinet, crossV, crossH, handle);
  return g;
}
