import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps, ObjectSsotEntry } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

export function buildTable1SeatObject(props: FloorplanObjectBuildProps): THREE.Group {
  const g = new THREE.Group();
  const { darkMatte, themePrimary: wood } = createStandardObjectPalette(props.statusColor);

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.055, 32), wood);
  top.position.y = 0.72;
  top.castShadow = true;
  top.receiveShadow = true;

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.68, 16), darkMatte);
  stem.position.y = 0.36;

  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.045, 24), darkMatte);
  foot.position.y = 0.0225;

  g.add(top, stem, foot);
  return g;
}

export const table1SeatObject: ObjectSsotEntry = {
  label: "Meja 1 Seat",
  category: "dining",
  mountSurface: "floor",
  showDirectionArrow: false,
  shape: "circle",
  color: "#9A6238",
  defaultSize: { width: 0.72, height: 0.74, depth: 0.72 },
  buildModel: buildTable1SeatObject,
};
