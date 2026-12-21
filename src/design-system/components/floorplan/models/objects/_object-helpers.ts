// src/design-system/components/floorplan/models/objects/_object-helpers.ts

import {
  getChakraPaletteHex,
  tintNeutralHex,
} from "@/design-system/components/floorplan/utils/floorplan.color.utils";
import * as THREE from "three";

export const NEUTRAL_OCCUPIED_HEX = "#A3A3A3";
export const NEUTRAL_OCCUPIED_COLOR = 0xa3a3a3;

export function getThemePrimaryHex(): string {
  return getChakraPaletteHex("solid");
}

export function getThemePrimaryColor(): number {
  return new THREE.Color(getChakraPaletteHex("solid")).getHex();
}

export function createStandardObjectPalette(statusColor: number) {
  return {
    redBody: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.3,
      metalness: 0.25,
    }),
    darkMatte: new THREE.MeshStandardMaterial({
      color: new THREE.Color(tintNeutralHex("#494949ff")),
      roughness: 0.7,
      metalness: 0.1,
    }),
    brushedMetal: new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.35,
      metalness: 0.2,
    }),
    brassMat: new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.35,
      metalness: 0.2,
    }),
    whiteEnamel: new THREE.MeshStandardMaterial({
      color: new THREE.Color(tintNeutralHex("#f8fafc")),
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
    themePrimary: new THREE.MeshStandardMaterial({
      color: getThemePrimaryColor(),
      roughness: 0.72,
    }),
    neutralOccupied: new THREE.MeshStandardMaterial({
      color: new THREE.Color(tintNeutralHex(NEUTRAL_OCCUPIED_HEX)),
      roughness: 0.72,
    }),
  };
}
