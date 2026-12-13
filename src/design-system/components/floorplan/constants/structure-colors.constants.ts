// src/design-system/components/floorplan/constants/structure-colors.constants.ts

export const FLOORPLAN_3D_COLORS = {
  light: {
    wallTopCap: "#f4f4f4",
    wallBody: "#d4d4d4",
    openingFrame: "#3e4042ff",
    windowGlass: "#93c5fd",
    stairwellHole: "#5c5c5cff",
    floor: "#989898",
    stairFace: "#727579ff",
    stairStepLine: "#45474aff",
  },
  dark: {
    wallTopCap: "#6a717a",
    wallBody: "#565c64",
    openingFrame: "#000000ff",
    windowGlass: "#93c5fd",
    stairwellHole: "#424242ff",
    floor: "#3a3e44",
    stairFace: "#30363bff",
    stairStepLine: "#1d1e20ff",
  },
} as const;

export const STRUCTURE_2D_COLORS = {
  wall: "#475569",
  wallBox: "#475569",
  fence: "#94A3B8",
  door: "#0F172A",
  doorFill: "#FB923C",
  window: "#0F172A",
  windowFill: "#38BDF8",
  stair: "#64748B",
  stairFill: "rgba(100, 116, 139, 0.22)",
  printWall: "#0F172A",
  printFence: "#64748B",
  printDoorFill: "#FB923C",
  printWindowFill: "#38BDF8",
} as const;

