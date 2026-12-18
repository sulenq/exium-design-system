// src/design-system/components/floorplan/models/objects/dining-table.object.ts

import { createStandardObjectPalette } from "@/design-system/components/floorplan/models/objects/_object-helpers";
import { buildChairObject } from "@/design-system/components/floorplan/models/objects/chair.object";
import type {
  DiningTableMeta,
  DiningTableShape,
  FloorplanObjectBuildProps,
  ObjectSsotEntry,
} from "@/design-system/components/floorplan/types/floorplan.type";
import * as THREE from "three";

const MIN_TABLE_SIZE = 0.5;
const CHAIR_CLEARANCE_OFFSET = 0.18;
const MIN_CHAIR_SPACING = 0.56;

export const DEFAULT_DINING_TABLE_META: DiningTableMeta = {
  shape: "rectangle",
  width: 1.4,
  depth: 0.85,
  seating: {
    top: 2,
    right: 0,
    bottom: 2,
    left: 0,
  },
};

function toNonNegInt(val: unknown, fallback: number): number {
  const n = typeof val === "number" ? val : Number(val);
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : fallback;
}

function toTableDim(val: unknown, fallback: number): number {
  const n = typeof val === "number" ? val : Number(val);
  return Number.isFinite(n) ? Math.max(MIN_TABLE_SIZE, n) : fallback;
}

export function resolveDiningTableMeta(
  rawMeta?: Record<string, unknown>,
): DiningTableMeta {
  const rawShape = rawMeta?.shape;
  const shape: DiningTableShape =
    rawShape === "ellipse" ? "ellipse" : "rectangle";

  const width = toTableDim(rawMeta?.width, DEFAULT_DINING_TABLE_META.width);
  const depth = toTableDim(rawMeta?.depth, DEFAULT_DINING_TABLE_META.depth);

  const rawSeating =
    rawMeta?.seating && typeof rawMeta.seating === "object"
      ? (rawMeta.seating as Record<string, unknown>)
      : {};

  return {
    shape,
    width,
    depth,
    seating: {
      top: toNonNegInt(rawSeating.top, DEFAULT_DINING_TABLE_META.seating.top),
      right: toNonNegInt(
        rawSeating.right,
        DEFAULT_DINING_TABLE_META.seating.right,
      ),
      bottom: toNonNegInt(
        rawSeating.bottom,
        DEFAULT_DINING_TABLE_META.seating.bottom,
      ),
      left: toNonNegInt(
        rawSeating.left,
        DEFAULT_DINING_TABLE_META.seating.left,
      ),
    },
  };
}

function placeSideChairs(
  parent: THREE.Group,
  props: FloorplanObjectBuildProps,
  count: number,
  _sideLength: number,
  fixedOffset: number,
  axis: "x" | "z",
  rotY: number,
) {
  if (count <= 0) return;
  for (let i = 0; i < count; i++) {
    const t = (i - (count - 1) / 2) * MIN_CHAIR_SPACING;
    const chair = buildChairObject(props);
    if (axis === "x") {
      chair.position.set(t, 0, fixedOffset);
    } else {
      chair.position.set(fixedOffset, 0, t);
    }
    chair.rotation.y = rotY;
    parent.add(chair);
  }
}

export function buildDiningTableObject(
  props: FloorplanObjectBuildProps,
): THREE.Group {
  const g = new THREE.Group();
  const { darkMatte, themePrimary: wood } = createStandardObjectPalette(
    props.statusColor,
  );
  const { shape, width, depth, seating } = resolveDiningTableMeta(props.meta);

  if (shape === "ellipse") {
    const rx = width / 2;
    const rz = depth / 2;
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 0.055, 32),
      wood,
    );
    top.scale.set(rx, 1, rz);
    top.position.y = 0.72;
    top.castShadow = true;
    top.receiveShadow = true;

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.07, 0.68, 16),
      darkMatte,
    );
    stem.position.y = 0.36;

    const footRadius = Math.min(Math.min(rx, rz) * 0.65, 0.32);
    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(footRadius * 0.9, footRadius, 0.045, 24),
      darkMatte,
    );
    foot.position.y = 0.0225;

    g.add(top, stem, foot);

    const quadrants: Array<{ count: number; centerAngle: number }> = [
      { count: seating.top, centerAngle: -Math.PI / 2 },
      { count: seating.right, centerAngle: 0 },
      { count: seating.bottom, centerAngle: Math.PI / 2 },
      { count: seating.left, centerAngle: Math.PI },
    ];
    const totalChairs =
      seating.top + seating.right + seating.bottom + seating.left;
    const minOrbit =
      totalChairs > 1 ? (totalChairs * MIN_CHAIR_SPACING) / (2 * Math.PI) : 0;
    const orbitRx = Math.max(rx + CHAIR_CLEARANCE_OFFSET, minOrbit);
    const orbitRz = Math.max(rz + CHAIR_CLEARANCE_OFFSET, minOrbit);
    const sectorSpan = Math.PI / 2;

    for (const q of quadrants) {
      if (q.count <= 0) continue;
      for (let i = 0; i < q.count; i++) {
        const offsetFrac = q.count === 1 ? 0 : (i + 0.5) / q.count - 0.5;
        const angle = q.centerAngle + offsetFrac * (sectorSpan * 0.85);
        const cx = Math.cos(angle) * orbitRx;
        const cz = Math.sin(angle) * orbitRz;
        const chair = buildChairObject(props);
        chair.position.set(cx, 0, cz);
        chair.rotation.y = Math.atan2(-cx, -cz);
        g.add(chair);
      }
    }

    return g;
  }

  // Rectangle & Square
  const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.055, depth), wood);
  top.position.y = 0.72;
  top.castShadow = true;
  top.receiveShadow = true;

  const legX = Math.max(0.14, width / 2 - 0.11);
  const legZ = Math.max(0.14, depth / 2 - 0.11);
  const legGeo = new THREE.CylinderGeometry(0.035, 0.04, 0.69, 12);
  for (const x of [-legX, legX]) {
    for (const z of [-legZ, legZ]) {
      const leg = new THREE.Mesh(legGeo, darkMatte);
      leg.position.set(x, 0.345, z);
      g.add(leg);
    }
  }

  const sideBarGeo = new THREE.BoxGeometry(0.045, 0.045, legZ * 2);
  for (const x of [-legX, legX]) {
    const sideBar = new THREE.Mesh(sideBarGeo, darkMatte);
    sideBar.position.set(x, 0.22, 0);
    g.add(sideBar);
  }

  const support = new THREE.Mesh(
    new THREE.BoxGeometry(legX * 2, 0.045, 0.045),
    darkMatte,
  );
  support.position.y = 0.22;
  g.add(top, support);

  // Seating around 4 sides
  placeSideChairs(
    g,
    props,
    seating.top,
    width,
    -(depth / 2 + CHAIR_CLEARANCE_OFFSET),
    "x",
    0,
  );
  placeSideChairs(
    g,
    props,
    seating.bottom,
    width,
    depth / 2 + CHAIR_CLEARANCE_OFFSET,
    "x",
    Math.PI,
  );
  placeSideChairs(
    g,
    props,
    seating.left,
    depth,
    -(width / 2 + CHAIR_CLEARANCE_OFFSET),
    "z",
    Math.PI / 2,
  );
  placeSideChairs(
    g,
    props,
    seating.right,
    depth,
    width / 2 + CHAIR_CLEARANCE_OFFSET,
    "z",
    -Math.PI / 2,
  );

  return g;
}

export const diningTableObject: ObjectSsotEntry = {
  label: "Meja Makan",
  category: "dining",
  mountSurface: "floor",
  showDirectionArrow: false,
  shape: "square",
  color: "#9A6238",
  defaultSize: {
    width: DEFAULT_DINING_TABLE_META.width,
    height: 0.95,
    depth: DEFAULT_DINING_TABLE_META.depth,
  },
  buildModel: buildDiningTableObject,
};
