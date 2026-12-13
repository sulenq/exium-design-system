// src/design-system/components/floorplan/constants/floorplan.constants.ts

import type {
  FloorplanObjectStatus,
  ObjectFaceAxis,
} from "@/design-system/components/floorplan/types/floorplan.type";

/** Uniform structural dimensions (meters) for clean, consistent UI rendering. */
export const STANDARD_WALL_HEIGHT = 3.0;
export const WALL_PLINTH_HEIGHT = 0.45;
export const STANDARD_WALL_THICKNESS = 0.2;
export const STANDARD_FENCE_HEIGHT = 1.0;
export const STANDARD_FENCE_THICKNESS = 0.12;
export const STANDARD_DECORATIVE_BLOCK_HEIGHT = 1.0;

export const STANDARD_DOOR_HEIGHT = 2.2;
export const DEFAULT_DOOR_WIDTH = 1.0;

/** Window height is locked to 1/2 door height (1.10m), top-aligned at 2.20m. */
export const STANDARD_WINDOW_HEIGHT = 1.1;
export const STANDARD_WINDOW_SILL_HEIGHT = 1.1;
export const DEFAULT_WINDOW_WIDTH = 1.6;

export const MIN_SEGMENT_LENGTH = 0.5;
export const MIN_STAIR_LENGTH = 0.5;
export const DEFAULT_STAIR_WIDTH = 1.0; // 1 grid square (1.0m)
export const STAIR_SIDE_WALL_HEIGHT = 0.9;
export const STAIR_SIDE_WALL_THICKNESS = 0.12;

/** Uniform object heights & mount elevations. */
export const STANDARD_FLOOR_OBJECT_HEIGHT = 0.85;
export const STANDARD_WALL_MOUNT_HEIGHT = 1.45;
export const STANDARD_CEILING_MOUNT_HEIGHT = STANDARD_WALL_HEIGHT - 0.04;

/** Snapping & clustering thresholds (meters). */
export const DEFAULT_GRID_SNAP_STEP = 0.25;
export const STRUCTURE_GRID_SNAP_STEP = 0.5;
export const ENDPOINT_MAGNET_RADIUS = 0.35;
export const WALL_SNAP_RADIUS = 0.7;
export const HYBRID_WALL_SNAP_RADIUS = 0.5;
export const ALIGNMENT_SNAP_THRESHOLD = 0.2;
export const CLUSTER_RADIUS_2D = 0.55;

export const STATUS_COLORS_HEX: Record<FloorplanObjectStatus, string> = {
  normal: "#16A34A",
  warning: "#EA580C",
  critical: "#DC2626",
  offline: "#64748B",
};

export const STATUS_LABELS: Record<FloorplanObjectStatus, string> = {
  normal: "Normal",
  warning: "Warning",
  critical: "Critical",
  offline: "Offline",
};

export const FACE_AXIS_ROTATION_OFFSET: Record<ObjectFaceAxis, number> = {
  "+z": 0,
  "-z": Math.PI,
  "+x": -Math.PI / 2,
  "-x": Math.PI / 2,
};
