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
    blockBody: "#a3a3a3",
    blockTop: "#a3a3a3",
  },
  dark: {
    wallTopCap: "#6f7175",
    wallBody: "#5a5c60",
    openingFrame: "#000000ff",
    windowGlass: "#93c5fd",
    stairwellHole: "#424242ff",
    floor: "#3d3e41",
    stairFace: "#373839ff",
    stairStepLine: "#1e1e1fff",
    blockBody: "#454545",
    blockTop: "#454545",
  },
} as const;

export const STRUCTURE_2D_COLORS = {
  floor: "#64748B",
  floorFill: "rgba(148, 163, 184, 0.28)",
  wall: "#475569",
  fence: "#94A3B8",
  door: "#0F172A",
  doorFill: "#FB923C",
  window: "#0F172A",
  windowFill: "#38BDF8",
  stair: "#64748B",
  stairFill: "rgba(100, 116, 139, 0.22)",
  block: "#404040",
  blockFill: "rgba(115, 115, 115, 0.38)",
  printWall: "#0F172A",
  printFence: "#64748B",
  printDoorFill: "#FB923C",
  printWindowFill: "#38BDF8",
} as const;
