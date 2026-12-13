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
  door: "#D97706",
  doorFill: "#FEF3C7",
  window: "#0284C7",
  windowFill: "#E0F2FE",
  stair: "#64748B",
  stairFill: "rgba(100, 116, 139, 0.22)",
  printWall: "#0F172A",
  printFence: "#64748B",
  printDoorFill: "#FB923C",
  printWindowFill: "#38BDF8",
} as const;

