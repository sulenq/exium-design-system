import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import { getTintedFloorplan3DPalette } from "@/design-system/components/floorplan/utils/floorplan.color.utils";
import type {
  DiningChairVariant,
  FloorplanObjectBuildProps,
  ObjectSsotEntry,
} from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

export function buildChairObject(
  props: FloorplanObjectBuildProps,
  variant: DiningChairVariant = "dining",
): THREE.Group {
  const g = new THREE.Group();
  const { darkMatte } = createStandardObjectPalette(props.statusColor);
  const structurePalette = getTintedFloorplan3DPalette(props.isDark);
  const seatMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(structurePalette.blockTop),
    roughness: 0.72,
  });

  if (variant === "stool") {
    const seat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.19, 0.19, 0.06, 20),
      seatMat,
    );
    seat.position.y = 0.46;

    const legGeo = new THREE.CylinderGeometry(0.016, 0.02, 0.44, 10);
    for (const [x, z] of [
      [-0.12, -0.12],
      [0.12, -0.12],
      [-0.12, 0.12],
      [0.12, 0.12],
    ]) {
      const leg = new THREE.Mesh(legGeo, darkMatte);
      leg.position.set(x, 0.22, z);
      g.add(leg);
    }

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.012, 8, 20),
      darkMatte,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.16;

    g.add(seat, ring);
    return g;
  }

  if (variant === "armchair") {
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.08, 0.48),
      seatMat,
    );
    seat.position.y = 0.46;

    const back = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.52, 0.075),
      seatMat,
    );
    back.position.set(0, 0.74, -0.205);

    // Armrest top bar (horizontal) + slanted front post (hollow middle, slopes forward at bottom)
    const armTopGeo = new THREE.BoxGeometry(0.06, 0.045, 0.34);
    const dx = 0.09; // bottom extends forward (+Z) relative to top
    const dy = 0.19; // height from seat top (0.46) to armrest (0.65)
    const postLen = Math.hypot(dx, dy);
    const postTilt = Math.atan2(dx, dy);
    const armPostGeo = new THREE.BoxGeometry(0.055, postLen, 0.05);

    for (const x of [-0.22, 0.22]) {
      const armTop = new THREE.Mesh(armTopGeo, seatMat);
      armTop.position.set(x, 0.65, -0.04);

      const post = new THREE.Mesh(armPostGeo, seatMat);
      post.position.set(x, 0.46 + dy / 2, 0.11 + dx / 2);
      post.rotation.x = -postTilt;

      g.add(armTop, post);
    }

    const legGeometry = new THREE.CylinderGeometry(0.02, 0.024, 0.44, 10);
    for (const x of [-0.19, 0.19]) {
      for (const z of [-0.18, 0.18]) {
        const leg = new THREE.Mesh(legGeometry, darkMatte);
        leg.position.set(x, 0.22, z);
        g.add(leg);
      }
    }

    g.add(seat, back);
    return g;
  }

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.44), seatMat);
  seat.position.y = 0.46;

  const back = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.48, 0.065),
    seatMat,
  );
  back.position.set(0, 0.73, -0.19);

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
