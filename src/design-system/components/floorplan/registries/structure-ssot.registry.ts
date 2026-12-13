// src/design-system/components/floorplan/registries/structure-ssot.registry.ts

import type {
  StructureSsotEntry,
  StructureToolKey,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { t } from "@/shared/libs/i18n";
import {
  AppWindowIcon,
  DoorOpenIcon,
  SquareIcon,
  StairsIcon,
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
  wall: {
    key: "wall",
    getLabel: () => t["floorplan.tool_wall"](),
    icon: WallIcon,
    interaction: "draw",
    legend: {
      shape: "line",
      color: "#475569",
      strokeWidth: 0.24,
    },
  },
  "wall-box": {
    key: "wall-box",
    getLabel: () => t["floorplan.tool_wall_box"](),
    icon: SquareIcon,
    interaction: "place-floor",
    legend: {
      shape: "box",
      color: "#475569",
      strokeWidth: 0.24,
    },
  },
  fence: {
    key: "fence",
    getLabel: () => "Pagar",
    icon: WallIcon,
    interaction: "draw",
    legend: {
      shape: "dashed-line",
      color: "#94A3B8",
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
      color: "#D97706",
      fill: "#FEF3C7",
    },
  },
  window: {
    key: "window",
    getLabel: () => t["floorplan.tool_window"](),
    icon: AppWindowIcon,
    interaction: "place-wall",
    legend: {
      shape: "window",
      color: "#0284C7",
      fill: "#E0F2FE",
    },
  },
  stair: {
    key: "stair",
    getLabel: () => "Tangga 1 Arah",
    icon: StairsIcon,
    interaction: "place-floor",
    legend: {
      shape: "stair",
      color: "#64748B",
      fill: "rgba(100, 116, 139, 0.22)",
    },
  },
  "stair-l": {
    key: "stair-l",
    getLabel: () => "Tangga Letter L",
    icon: StairsIcon,
    interaction: "place-floor",
    legend: {
      shape: "stair-l",
      color: "#64748B",
      fill: "rgba(100, 116, 139, 0.22)",
    },
  },
  "stair-u": {
    key: "stair-u",
    getLabel: () => "Tangga Letter U",
    icon: StairsIcon,
    interaction: "place-floor",
    legend: {
      shape: "stair-u",
      color: "#64748B",
      fill: "rgba(100, 116, 139, 0.22)",
    },
  },
};

export const STRUCTURE_SSOT_LIST: StructureSsotEntry[] = Object.values(
  STRUCTURE_SSOT_REGISTRY,
);

