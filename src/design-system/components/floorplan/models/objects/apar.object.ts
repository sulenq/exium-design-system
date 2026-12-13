// src/design-system/components/floorplan/models/objects/apar.object.ts

import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

/**
 * APAR (Fire Extinguisher) — upright on floor or wall bracket; face (+Z) has gauge & hose.
 */
export function buildAparObject(props: FloorplanObjectBuildProps): THREE.Group {
  const g = new THREE.Group();
  const { redBody, darkMatte, brushedMetal, whiteEnamel, statusAccent } =
    createStandardObjectPalette(props.statusColor);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.2, 0.06, 18),
    darkMatte,
  );
  base.position.y = 0.03;

  const cyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.56, 20),
    redBody,
  );
  cyl.position.y = 0.34;
  cyl.castShadow = true;

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    redBody,
  );
  dome.position.y = 0.62;

  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.185, 0.16, 18),
    whiteEnamel,
  );
  band.position.y = 0.38;

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.055, 0.11, 12),
    brushedMetal,
  );
  neck.position.y = 0.82;

  const lever = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.035, 0.05),
    darkMatte,
  );
  lever.position.set(0.06, 0.88, 0);
  lever.rotation.z = 0.2;

  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.03, 0.83, 0),
    new THREE.Vector3(-0.21, 0.72, 0.06),
    new THREE.Vector3(-0.22, 0.34, 0.1),
  ]);
  const hose = new THREE.Mesh(
    new THREE.TubeGeometry(hoseCurve, 12, 0.022, 8, false),
    darkMatte,
  );

  const gauge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.025, 12),
    statusAccent,
  );
  gauge.rotation.x = Math.PI / 2;
  gauge.position.set(0, 0.82, 0.055);

  g.add(base, cyl, dome, band, neck, lever, hose, gauge);
  return g;
}
