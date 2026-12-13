// src/design-system/components/floorplan/models/objects/fire-alarm.object.ts

import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

/**
 * Fire Alarm — wall-mounted; face (+Z) has the bell & push recess.
 */
export function buildFireAlarmObject(
  props: FloorplanObjectBuildProps,
): THREE.Group {
  const g = new THREE.Group();
  const { redBody, brushedMetal, whiteEnamel, statusAccent } =
    createStandardObjectPalette(props.statusColor);

  const backplate = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.42, 0.14),
    redBody,
  );
  backplate.position.y = 0.21;

  const recess = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.04),
    whiteEnamel,
  );
  recess.position.set(0, 0.18, 0.07);

  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    redBody,
  );
  bell.rotation.x = Math.PI / 2;
  bell.position.set(0, 0.52, 0.05);

  const striker = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.11, 10),
    brushedMetal,
  );
  striker.position.set(0, 0.39, 0.06);

  const beacon = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.055, 0.07),
    statusAccent,
  );
  beacon.position.set(0, 0.72, 0.05);

  g.add(backplate, recess, bell, striker, beacon);
  return g;
}
