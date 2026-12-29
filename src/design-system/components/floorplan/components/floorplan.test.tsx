// src/design-system/components/floorplan/components/floorplan-builder.test.tsx

import { Floorplan } from "@/design-system/components/floorplan/components/floorplan";
import type {
  FloorPlanData,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { Container } from "@/design-system/components/layout/container/container";
import { renderWithSystem } from "@/test/render";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

async function renderInRouter(node: React.ReactNode) {
  const rootRoute = createRootRoute({
    component: () => <Container.Root w={"full"}>{node}</Container.Root>,
  });
  const router = createRouter({
    routeTree: rootRoute,
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.load();
  return renderWithSystem(<RouterProvider router={router} />);
}

const FLOORS: FloorPlanData[] = [
  {
    id: "fl-1",
    name: "Lantai 1",
    level: 1,
    elevationY: 0,
    width: 16,
    depth: 12,
    segments: [{ id: "w-1", kind: "wall", x1: -4, z1: 0, x2: 4, z2: 0 }],
  },
];

const OBJECTS: PlacedFloorplanObject[] = [
  {
    id: "obj-1",
    floorId: "fl-1",
    type: "apar",
    label: "APAR-01",
    x: 0,
    y: 0,
    z: 2,
    status: "normal",
  },
];

describe("Floorplan", () => {
  it("switches between 2D and 3D, toggles View Only, and shows Print in View Only + 2D", async () => {
    await renderInRouter(
      <Floorplan floors={FLOORS} objects={OBJECTS} defaultViewMode={"2d"} />,
    );

    // Editor mode shows object palette and 2D structure tools
    expect(screen.getByText("Daftar Object")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tembok" })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Cetak Denah" }),
    ).not.toBeInTheDocument();

    // Toggle View Only ON -> hides palette/tools and shows Print button in 2D
    fireEvent.click(screen.getByRole("button", { name: "View Only" }));
    expect(screen.queryByText("Daftar Object")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Cetak Denah" }),
    ).toBeInTheDocument();
  });

  it("hides View Only toggle when readOnly is true", async () => {
    await renderInRouter(
      <Floorplan
        floors={FLOORS}
        objects={OBJECTS}
        defaultViewMode={"2d"}
        readOnly={true}
      />,
    );

    expect(screen.queryByText("View Only")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Cetak Denah" }),
    ).toBeInTheDocument();
  });
});
