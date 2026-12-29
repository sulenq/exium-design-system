// src/design-system/components/floorplan/models/objects/smoke-detector.object.ts

import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

/**
 * Smoke Detector — ceiling-mounted, hangs downward along -Y.
 */
export function buildSmokeDetectorObject(
  props: FloorplanObjectBuildProps,
): THREE.Group {
  const g = new THREE.Group();
  const { darkMatte, whiteEnamel, statusAccent } = createStandardObjectPalette(
    props.statusColor,
  );

  const mount = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.3, 0.07, 20),
    whiteEnamel,
  );
  const chamber = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21, 0.25, 0.1, 20),
    darkMatte,
  );
  chamber.position.y = -0.08;

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.21, 0.05, 20),
    whiteEnamel,
  );
  cap.position.y = -0.15;

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 12),
    statusAccent,
  );
  led.position.set(0.1, -0.18, 0);

  g.add(mount, chamber, cap, led);
  return g;
}
