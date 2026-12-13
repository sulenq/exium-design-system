// src/design-system/components/floorplan/models/objects/assembly-point.object.ts

import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

/**
 * Assembly Point — floor-mounted sign stand with uniform UI height.
 */
export function buildAssemblyPointObject(
  props: FloorplanObjectBuildProps,
): THREE.Group {
  const g = new THREE.Group();
  const { darkMatte, brushedMetal, whiteEnamel, emeraldMat } =
    createStandardObjectPalette(props.statusColor);

  const footing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.32, 0.12, 16),
    darkMatte,
  );
  footing.position.y = 0.06;

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 1.35, 12),
    brushedMetal,
  );
  pole.position.y = 0.72;

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.62, 0.06),
    emeraldMat,
  );
  board.position.y = 1.6;
  board.castShadow = true;

  const inner = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.5, 0.07),
    whiteEnamel,
  );
  inner.position.y = 1.6;

  const core = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.4, 0.08),
    emeraldMat,
  );
  core.position.y = 1.6;

  g.add(footing, pole, board, inner, core);
  return g;
}
