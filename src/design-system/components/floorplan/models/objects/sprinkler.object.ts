// src/design-system/components/floorplan/models/objects/sprinkler.object.ts

import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

/**
 * Sprinkler — ceiling-mounted, hangs downward along -Y.
 */
export function buildSprinklerObject(
  props: FloorplanObjectBuildProps,
): THREE.Group {
  const g = new THREE.Group();
  const { brushedMetal, brassMat, statusAccent } = createStandardObjectPalette(
    props.statusColor,
  );

  const flange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.045, 18),
    brushedMetal,
  );
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.05, 0.16, 12),
    brassMat,
  );
  stem.position.y = -0.09;

  const bulb = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.12, 10),
    statusAccent,
  );
  bulb.position.y = -0.2;

  const deflector = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.13, 0.03, 16),
    brassMat,
  );
  deflector.position.y = -0.27;

  g.add(flange, stem, bulb, deflector);
  return g;
}
