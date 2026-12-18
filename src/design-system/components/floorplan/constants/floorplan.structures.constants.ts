// src/design-system/components/floorplan/registries/structure-ssot.registry.ts

import { STRUCTURE_2D_COLORS } from "@/design-system/components/floorplan/constants/floorplan.structure-colors.constants";
import type {
  StructureSsotEntry,
  StructureToolKey,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { t } from "@/shared/libs/i18n";
import {
  AppWindowIcon,
  CubeIcon,
  CylinderIcon,
  DoorOpenIcon,
  PolygonIcon,
  SquareIcon,
  StairsIcon,
  TagIcon,
  TriangleIcon,
  WallIcon,
} from "@phosphor-icons/react";

/**
 * Single Source of Truth (SSOT) for all structural building items.
 * Keyed by structure tool key (`wall`, `wall-box`, `fence`, `door`, `window`, `stair`, `stair-l`, `stair-u`).
 * Edit labels, interaction types, and 2D/Print legend colors & shapes here.
 */
export const STRUCTURE_SSOT_REGISTRY: Record<
  StructureToolKey,
  StructureSsotEntry
> = {
  label: {
    key: "label",
    getLabel: () => t["floorplan.tool_label"](),
    icon: TagIcon,
    interaction: "place-floor",
    legend: {
      shape: "label",
      color: STRUCTURE_2D_COLORS.label,
      fill: STRUCTURE_2D_COLORS.labelFill,
    },
  },
  floor: {
    key: "floor",
    getLabel: () => t["floorplan.tool_floor"](),
    icon: PolygonIcon,
    interaction: "draw-polygon",
    legend: {
      shape: "floor",
      color: STRUCTURE_2D_COLORS.floor,
      fill: STRUCTURE_2D_COLORS.floorFill,
    },
  },
  wall: {
    key: "wall",
    getLabel: () => t["floorplan.tool_wall"](),
    icon: WallIcon,
    interaction: "draw",
    legend: {
      shape: "line",
      color: STRUCTURE_2D_COLORS.wall,
      strokeWidth: 0.24,
    },
  },
  "wall-box": {
    key: "wall-box",
    getLabel: () => t["floorplan.tool_wall_box"](),
    icon: SquareIcon,
    interaction: "draw-polygon",
    legend: {
      shape: "box",
      color: STRUCTURE_2D_COLORS.wall,
      strokeWidth: 0.24,
    },
  },
  "glass-wall": {
    key: "glass-wall",
    getLabel: () => t["floorplan.tool_glass_wall"](),
    icon: WallIcon,
    interaction: "draw",
    legend: {
      shape: "glass-wall",
      color: STRUCTURE_2D_COLORS.glassWall,
      strokeWidth: 0.2,
    },
  },
  fence: {
    key: "fence",
    getLabel: () => t["floorplan.tool_fence"](),
    icon: WallIcon,
    interaction: "draw",
    legend: {
      shape: "dashed-line",
      color: STRUCTURE_2D_COLORS.fence,
      strokeWidth: 0.14,
      strokeDasharray: "0.28 0.2",
    },
  },
  door: {
    key: "door",
    getLabel: () => t["floorplan.tool_door"](),
    icon: DoorOpenIcon,
    interaction: "place-wall",
    legend: {
      shape: "door",
      color: STRUCTURE_2D_COLORS.door,
      fill: STRUCTURE_2D_COLORS.doorFill,
    },
  },
  window: {
    key: "window",
    getLabel: () => t["floorplan.tool_window"](),
    icon: AppWindowIcon,
    interaction: "place-wall",
    legend: {
      shape: "window",
      color: STRUCTURE_2D_COLORS.window,
      fill: STRUCTURE_2D_COLORS.windowFill,
    },
  },
  stair: {
    key: "stair",
    getLabel: () => t["floorplan.tool_stair_straight"](),
    icon: StairsIcon,
    interaction: "place-floor",
    legend: {
      shape: "stair",
      color: STRUCTURE_2D_COLORS.stair,
      fill: STRUCTURE_2D_COLORS.stairFill,
    },
  },
  "stair-l": {
    key: "stair-l",
    getLabel: () => t["floorplan.tool_stair_l"](),
    icon: StairsIcon,
    interaction: "place-floor",
    legend: {
      shape: "stair-l",
      color: STRUCTURE_2D_COLORS.stair,
      fill: STRUCTURE_2D_COLORS.stairFill,
    },
  },
  "stair-u": {
    key: "stair-u",
    getLabel: () => t["floorplan.tool_stair_u"](),
    icon: StairsIcon,
    interaction: "place-floor",
    legend: {
      shape: "stair-u",
      color: STRUCTURE_2D_COLORS.stair,
      fill: STRUCTURE_2D_COLORS.stairFill,
    },
  },
  "block-cube": {
    key: "block-cube",
    getLabel: () => t["floorplan.tool_block_cube"](),
    icon: CubeIcon,
    interaction: "place-floor",
    legend: {
      shape: "block-cube",
      color: STRUCTURE_2D_COLORS.block,
      fill: STRUCTURE_2D_COLORS.blockFill,
    },
  },
  "block-ramp": {
    key: "block-ramp",
    getLabel: () => t["floorplan.tool_block_ramp"](),
    icon: TriangleIcon,
    interaction: "place-floor",
    legend: {
      shape: "block-ramp",
      color: STRUCTURE_2D_COLORS.block,
      fill: STRUCTURE_2D_COLORS.blockFill,
    },
  },
  "block-cylinder": {
    key: "block-cylinder",
    getLabel: () => t["floorplan.tool_block_cylinder"](),
    icon: CylinderIcon,
    interaction: "place-floor",
    legend: {
      shape: "block-cylinder",
      color: STRUCTURE_2D_COLORS.block,
      fill: STRUCTURE_2D_COLORS.blockFill,
    },
  },
  "block-prism": {
    key: "block-prism",
    getLabel: () => t["floorplan.tool_block_prism"](),
    icon: TriangleIcon,
    interaction: "place-floor",
    legend: {
      shape: "block-prism",
      color: STRUCTURE_2D_COLORS.block,
      fill: STRUCTURE_2D_COLORS.blockFill,
    },
  },
};

export const STRUCTURE_SSOT_LIST: StructureSsotEntry[] = Object.values(
  STRUCTURE_SSOT_REGISTRY,
);
