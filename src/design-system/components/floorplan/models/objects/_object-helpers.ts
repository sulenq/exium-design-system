// src/design-system/components/floorplan/models/objects/_object-helpers.ts

import { useThemeStore } from "@/design-system/stores/theme-store";
import * as THREE from "three";

const THEME_PALETTE_HEX: Record<string, number> = {
  red: 0xdc2626,
  orange: 0xea580c,
  amber: 0xd97706,
  yellow: 0xca8a04,
  lime: 0x65a30d,
  green: 0x16a34a,
  emerald: 0x059669,
  teal: 0x0d9488,
  cyan: 0x0891b2,
  sky: 0x0284c7,
  blue: 0x2563eb,
  indigo: 0x4f46e5,
  violet: 0x7c3aed,
  purple: 0x9333ea,
  fuchsia: 0xc026d3,
  pink: 0xdb2777,
  rose: 0xe11d48,
};

export const NEUTRAL_OCCUPIED_COLOR = 0x94a3b8;
export const NEUTRAL_OCCUPIED_HEX = "#94A3B8";

export function getThemePrimaryColor(): number {
  const palette = useThemeStore.getState().theme.colorPalette;
  return THEME_PALETTE_HEX[palette] ?? 0x2563eb;
}

export function getThemePrimaryHex(): string {
  return `#${getThemePrimaryColor().toString(16).padStart(6, "0")}`;
}

export function createStandardObjectPalette(statusColor: number) {
  return {
    redBody: new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.3,
      metalness: 0.25,
    }),
    darkMatte: new THREE.MeshStandardMaterial({
      color: 0x000000,
      roughness: 0.7,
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
    themePrimary: new THREE.MeshStandardMaterial({
      color: getThemePrimaryColor(),
      roughness: 0.72,
    }),
    neutralOccupied: new THREE.MeshStandardMaterial({
      color: NEUTRAL_OCCUPIED_COLOR,
      roughness: 0.72,
    }),
  };
}
