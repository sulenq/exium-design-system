// src/design-system/components/floorplan/models/objects/emergency-exit.object.ts

import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

/**
 * Emergency Exit Sign — wall-mounted; face (+Z) has the green illuminated exit panel.
 */
export function buildEmergencyExitObject(
  props: FloorplanObjectBuildProps,
): THREE.Group {
  const g = new THREE.Group();
  const { brushedMetal, redBody, whiteEnamel } =
    createStandardObjectPalette(props.statusColor);

  const housing = new THREE.Mesh(
    new THREE.BoxGeometry(0.88, 0.34, 0.12),
    brushedMetal,
  );
  housing.position.y = 0.2;

  const face = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.26, 0.04),
    redBody,
  );
  face.position.set(0, 0.2, 0.06);

  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.08, 0.05),
    whiteEnamel,
  );
  strip.position.set(0, 0.2, 0.075);

  g.add(housing, face, strip);
  return g;
}
