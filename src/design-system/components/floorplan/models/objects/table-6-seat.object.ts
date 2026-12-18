import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps, ObjectSsotEntry } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

export function buildTable6SeatObject(props: FloorplanObjectBuildProps): THREE.Group {
  const g = new THREE.Group();
  const { darkMatte, themePrimary: wood } = createStandardObjectPalette(props.statusColor);

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.055, 0.85), wood);
  top.position.y = 0.72;
  top.castShadow = true;
  top.receiveShadow = true;

  const legGeometry = new THREE.CylinderGeometry(0.035, 0.04, 0.69, 12);
  for (const x of [-0.77, 0.77]) {
    for (const z of [-0.31, 0.31]) {
      const leg = new THREE.Mesh(legGeometry, darkMatte);
      leg.position.set(x, 0.345, z);
      g.add(leg);
    }
  }

  const sideBarGeo = new THREE.BoxGeometry(0.045, 0.045, 0.62);
  for (const x of [-0.77, 0.77]) {
    const sideBar = new THREE.Mesh(sideBarGeo, darkMatte);
    sideBar.position.set(x, 0.22, 0);
    g.add(sideBar);
  }

  const support = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.045, 0.045), darkMatte);
  support.position.y = 0.22;

  g.add(top, support);
  return g;
}

export const table6SeatObject: ObjectSsotEntry = {
  label: "Meja 6 Seats",
  category: "dining",
  mountSurface: "floor",
  showDirectionArrow: false,
  shape: "square",
  color: "#9A6238",
  defaultSize: { width: 1.8, height: 0.74, depth: 0.85 },
  buildModel: buildTable6SeatObject,
};
