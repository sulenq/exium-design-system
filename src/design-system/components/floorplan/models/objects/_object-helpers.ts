// src/design-system/components/floorplan/models/objects/_object-helpers.ts

import * as THREE from "three";

export function createStandardObjectPalette(statusColor: number) {
  return {
    redBody: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.3,
      metalness: 0.25,
    }),
    darkMatte: new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.85,
      metalness: 0.1,
    }),
    brushedMetal: new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.22,
      metalness: 0.85,
    }),
    brassMat: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.28,
      metalness: 0.82,
    }),
    whiteEnamel: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.38,
      metalness: 0.12,
    }),
    emeraldMat: new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      roughness: 0.35,
      metalness: 0.15,
    }),
    statusAccent: new THREE.MeshStandardMaterial({
      color: statusColor,
      emissive: statusColor,
      emissiveIntensity: 0.28,
      roughness: 0.35,
      metalness: 0.2,
    }),
  };
}
