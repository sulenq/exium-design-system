// src/design-system/components/floorplan/components/floorplan-builder.tsx

import { Floorplan2DView } from "@/design-system/components/floorplan/components/floorplan-2d-view";
import { Floorplan3DView } from "@/design-system/components/floorplan/components/floorplan-3d-view";
import { FloorplanObjectToolbar } from "@/design-system/components/floorplan/components/floorplan-object-toolbar";
import { FloorplanPalette } from "@/design-system/components/floorplan/components/floorplan-palette";
import { FloorplanPrintSheet } from "@/design-system/components/floorplan/components/floorplan-print-sheet";
import { FloorplanTopBar } from "@/design-system/components/floorplan/components/floorplan-top-bar";
import { FloorplanProvider } from "@/design-system/components/floorplan/contexts/floorplan.context";
import { useFloorplanState } from "@/design-system/components/floorplan/hooks/use-floorplan-state";
import type { FloorplanBuilderProps } from "@/design-system/components/floorplan/types/floorplan.type";
import { getStairwellHolesForFloor } from "@/design-system/components/floorplan/utils/floorplan-geometry.utils";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";

export const FloorplanBuilder = (props: FloorplanBuilderProps) => {
  // Props
  const { height = "560px" } = props;

  // Hooks
  const ctx = useFloorplanState(props);

  if (!ctx) {
    return (
      <Box
        p={6}
        border={"1px solid"}
        borderColor={"border.subtle"}
        rounded={"md"}
      >
        <P fontSize={"sm"} color={"fg.muted"}>
          {t["floorplan.no_floors"]()}
        </P>
      </Box>
    );
  }

  return (
    <FloorplanProvider value={ctx}>
      <VStack w={"full"} gap={3} overflowY={"auto"}>
        <P fontSize={"sm"} fontWeight={"semibold"}>
          {ctx.title}
        </P>

        {/* Top Bar: Floor Switcher, Lot Controls, 2D/3D Switch, View Only Toggle, & Print */}
        <FloorplanTopBar />

        {/* Main Content Area: Optional Left Palette + Canvas */}
        <HStack
          align={"stretch"}
          gap={3}
          overflowY={"auto"}
          w={"full"}
          h={height}
          minH={"440px"}
        >
          {ctx.editableObjects && (
            <Box w={"230px"} flexShrink={0} h={"full"} overflow={"hidden"}>
              <FloorplanPalette />
            </Box>
          )}

          <Box pos={"relative"} flex={1} minW={0} h={"full"}>
            {ctx.viewMode === "2d" && (
              <Floorplan2DView
                floor={ctx.activeFloor}
                objects={ctx.floorObjects}
                catalog={ctx.catalog}
                selectedObjectId={ctx.selectedObjectId}
                activeTool={ctx.activeTool}
                activePlacementType={ctx.activePlacementType}
                editableStructure={
                  ctx.editableStructure && ctx.paletteTab === "structure"
                }
                editableObjects={
                  ctx.editableObjects &&
                  (ctx.isViewOnly || ctx.paletteTab === "objects")
                }
                openingWidth={ctx.openingWidth}
                legendColorBy={ctx.legendColorBy}
                gridSnapStep={ctx.gridSnapStep}
                stairwellHoles={getStairwellHolesForFloor(
                  ctx.activeFloor,
                  ctx.floors,
                )}
                onSelectObject={ctx.selectObject}
                onFloorChange={ctx.handleFloorChange}
                onPlaceObject={ctx.handlePlaceObject2D}
                onMoveObject={ctx.handleMoveObject2D}
                onUndoStructure={ctx.undo}
                northAngleDeg={ctx.northAngleDeg}
                onNorthAngleChange={ctx.setNorthAngleDeg}
                isHammerMode={ctx.isHammerMode}
                onDeleteObject={ctx.handleDeleteObject}
                wallBoxSize={ctx.wallBoxSize}
              />
            )}

            {ctx.viewMode === "3d" && (
              <Floorplan3DView
                floors={ctx.floors}
                activeFloorId={ctx.activeFloor.id}
                objects={ctx.objects}
                catalog={ctx.catalog}
                selectedObjectId={ctx.selectedObjectId}
                activePlacementType={ctx.activePlacementType}
                editableObjects={
                  ctx.editableObjects &&
                  (ctx.isViewOnly || ctx.paletteTab === "objects")
                }
                gridSnapStep={ctx.gridSnapStep}
                onSelectFloor={ctx.selectFloor}
                onSelectObject={ctx.selectObject}
                onPlaceObject={ctx.handlePlaceObject3D}
                onMoveObject={ctx.handleMoveObject3D}
                onCancelPlacement={() => ctx.setActivePlacementType(null)}
                editableStructure={
                  ctx.editableStructure && ctx.paletteTab === "structure"
                }
                onFloorChange={ctx.handleFloorChange}
                activeTool={ctx.activeTool}
                onSelectTool={ctx.setActiveTool}
                openingWidth={ctx.openingWidth}
                northAngleDeg={ctx.northAngleDeg}
                onNorthAngleChange={ctx.setNorthAngleDeg}
                isHammerMode={ctx.isHammerMode}
                onDeleteObject={ctx.handleDeleteObject}
                wallBoxSize={ctx.wallBoxSize}
              />
            )}

            {/* Floating Selection Mini-Toolbar */}
            {ctx.editableObjects &&
              ctx.selectedObject &&
              !ctx.activePlacementType && (
                <Box pos={"absolute"} top={3} right={3} zIndex={15}>
                  <FloorplanObjectToolbar
                    object={ctx.selectedObject}
                    template={ctx.selectedTemplate}
                    onDuplicate={ctx.handleDuplicateObject}
                    onDelete={ctx.handleDeleteObject}
                    onClose={() => ctx.selectObject(null)}
                  />
                </Box>
              )}
          </Box>
        </HStack>

        {/* Hidden Print Sheet (rendered only during @media print) */}
        <FloorplanPrintSheet
          floors={ctx.floors}
          objects={ctx.objects}
          catalog={ctx.catalog}
          legendColorBy={ctx.legendColorBy}
          title={ctx.title}
          northAngleDeg={ctx.northAngleDeg}
        />
      </VStack>
    </FloorplanProvider>
  );
};
