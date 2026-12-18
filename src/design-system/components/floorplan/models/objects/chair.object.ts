import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import type { FloorplanObjectBuildProps, ObjectSsotEntry } from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

export function buildChairObject(props: FloorplanObjectBuildProps): THREE.Group {
  const g = new THREE.Group();
  const { darkMatte, themePrimary: seatMat } = createStandardObjectPalette(
    props.statusColor,
  );

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.44), seatMat);
  seat.position.y = 0.46;
  seat.castShadow = true;

  const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.065), seatMat);
  back.position.set(0, 0.73, -0.19);
  back.castShadow = true;

  const legGeometry = new THREE.CylinderGeometry(0.018, 0.022, 0.44, 10);
  for (const x of [-0.17, 0.17]) {
    for (const z of [-0.16, 0.16]) {
      const leg = new THREE.Mesh(legGeometry, darkMatte);
      leg.position.set(x, 0.22, z);
      g.add(leg);
    }
  }

  g.add(seat, back);
  return g;
}

export const chairObject: ObjectSsotEntry = {
  label: "Kursi",
  category: "dining",
  mountSurface: "floor",
  shape: "square",
  color: "#9A6238",
  defaultSize: { width: 0.44, height: 0.95, depth: 0.44 },
  buildModel: buildChairObject,
};
