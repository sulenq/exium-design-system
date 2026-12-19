// src/design-system/components/floorplan/constants/structure-colors.constants.ts

export const FLOORPLAN_3D_COLORS = {
  light: {
    blockTop: "#e2e2e2",
    blockBody: "#c8c8c8",
    wallTop: "#ffffff",
    wallBody: "#ebebeb",
    openingFrame: "#4f5256",
    windowGlass: "#d4d4d4",
    stairwellHole: "#7a7a7a",
    floor: "#bcbcbc",
    stairFace: "#a8aaae",
    stairStepLine: "#6a6d72",
    labelBg: "#ffffff",
    labelBorder: "#cbd5e1",
    labelText: "#0f172a",
  },
  dark: {
    blockTop: "#7c7f85",
    blockBody: "#62656b",
    wallTop: "#9a9da3",
    wallBody: "#7e8187",
    openingFrame: "#1f2023",
    windowGlass: "#8a8a8a",
    stairwellHole: "#525252",
    floor: "#5c5e63",
    stairFace: "#56585c",
    stairStepLine: "#323438",
    labelBg: "#ffffff",
    labelBorder: "#cbd5e1",
    labelText: "#0f172a",
  },
} as const;

const tintNeutralCss = (base: string) =>
  `color-mix(in oklch, ${base}, var(--theme-primary-hex, #808080) 6%)`;

export const STRUCTURE_2D_COLORS = {
  floor: tintNeutralCss("#64748B"),
  floorFill: tintNeutralCss("rgba(148, 163, 184, 0.28)"),
  wall: tintNeutralCss("#475569"),
  glassWall: `color-mix(in oklch, #737373, var(--theme-primary-hex, #808080) 28%)`,
  fence: tintNeutralCss("#94A3B8"),
  door: tintNeutralCss("#0F172A"),
  doorFill: "#FB923C",
  window: tintNeutralCss("#0F172A"),
  windowFill: "#38BDF8",
  stair: tintNeutralCss("#64748B"),
  stairFill: tintNeutralCss("rgba(100, 116, 139, 0.22)"),
  block: "var(--chakra-colors-fg-muted)",
  blockFill: tintNeutralCss("rgba(161, 161, 170, 0.45)"),
  label: tintNeutralCss("#0F172A"),
  labelBorder: tintNeutralCss("#94A3B8"),
  labelFill: tintNeutralCss("#FFFFFF"),
  printWall: tintNeutralCss("#0F172A"),
  printFence: tintNeutralCss("#64748B"),
  printDoorFill: "#FB923C",
  printWindowFill: "#38BDF8",
} as const;
