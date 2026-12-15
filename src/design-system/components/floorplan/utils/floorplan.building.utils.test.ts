// src/design-system/components/floorplan/utils/floorplan-building.utils.test.ts

import { STRUCTURE_SSOT_REGISTRY } from "@/design-system/components/floorplan/registries/floorplan.structure-ssot.registry";
import type { FloorPlanData } from "@/design-system/components/floorplan/types/floorplan.type";
import { normalizeFloorsData } from "@/design-system/components/floorplan/utils/floorplan.building.utils";
import {
  getStructureToolHint,
  toolToBlockKind,
  toolToStairShape,
} from "@/design-system/components/floorplan/utils/floorplan.structure-actions.utils";
import { describe, expect, it } from "vitest";

describe("floorplan SSOT key normalization and helpers", () => {
  it("normalizes legacy stair shapes and decorative block kinds to SSOT keys", () => {
    const legacyFloors = [
      {
        id: "fl-legacy",
        name: "Legacy",
        level: 1,
        elevationY: 0,
        width: 20,
        depth: 20,
        segments: [],
        stairs: [
          {
            id: "s1",
            shape: "straight",
            x1: 0,
            z1: 0,
            x2: 3,
            z2: 0,
            width: 1,
            elevationStart: 0,
            elevationEnd: 3,
          },
          {
            id: "s2",
            shape: "l-shape",
            x1: 0,
            z1: 0,
            x2: 2,
            z2: 2,
            width: 1,
            elevationStart: 0,
            elevationEnd: 3,
          },
          {
            id: "s3",
            shape: "u-shape",
            x1: 0,
            z1: 0,
            x2: 0,
            z2: 1,
            width: 1,
            elevationStart: 0,
            elevationEnd: 3,
          },
        ],
        blocks: [
          {
            id: "b1",
            kind: "cube",
            x: 1,
            z: 1,
            width: 1,
            depth: 1,
            rotationY: 0,
          },
          {
            id: "b2",
            kind: "ramp",
            x: 2,
            z: 2,
            width: 2,
            depth: 1,
            rotationY: 0,
          },
          {
            id: "b3",
            kind: "cylinder",
            x: 3,
            z: 3,
            width: 1,
            depth: 1,
            rotationY: 0,
          },
          {
            id: "b4",
            kind: "prism",
            x: 4,
            z: 4,
            width: 1,
            depth: 1,
            rotationY: 0,
          },
        ],
      },
    ] as unknown as FloorPlanData[];

    const normalized = normalizeFloorsData(legacyFloors);
    expect(normalized[0].stairs?.map((s) => s.shape)).toEqual([
      "stair",
      "stair-l",
      "stair-u",
    ]);
    expect(normalized[0].blocks?.map((b) => b.kind)).toEqual([
      "block-cube",
      "block-ramp",
      "block-cylinder",
      "block-prism",
    ]);

    // Calling normalizeFloorsData again is idempotent and returns the same reference
    expect(normalizeFloorsData(normalized)).toBe(normalized);
  });

  it("maps SSOT tool keys 1:1 for stairs, blocks, and hints", () => {
    expect(toolToStairShape("stair")).toBe("stair");
    expect(toolToStairShape("stair-l")).toBe("stair-l");
    expect(toolToStairShape("stair-u")).toBe("stair-u");
    expect(toolToStairShape("wall")).toBeNull();

    expect(toolToBlockKind("block-cube")).toBe("block-cube");
    expect(toolToBlockKind("block-ramp")).toBe("block-ramp");
    expect(toolToBlockKind("block-cylinder")).toBe("block-cylinder");
    expect(toolToBlockKind("block-prism")).toBe("block-prism");
    expect(toolToBlockKind("floor")).toBeNull();

    const hint3d = getStructureToolHint("block-ramp", "3d");
    expect(hint3d).toContain(STRUCTURE_SSOT_REGISTRY["block-ramp"].getLabel());
  });
});

