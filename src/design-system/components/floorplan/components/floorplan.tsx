// src/design-system/components/floorplan/components/floorplan-builder.tsx

import { Floorplan2DView } from "@/design-system/components/floorplan/components/floorplan.2d-view";
import { Floorplan3DView } from "@/design-system/components/floorplan/components/floorplan.3d-view";
import { FloorplanObjectPanel } from "@/design-system/components/floorplan/components/floorplan.object-panel";
import { FloorplanPalette } from "@/design-system/components/floorplan/components/floorplan.palette";
import { FloorplanPrintSheet } from "@/design-system/components/floorplan/components/floorplan.print-sheet";
import { FloorplanTopBar } from "@/design-system/components/floorplan/components/floorplan.top-bar";
import { useFloorplanContext } from "@/design-system/components/floorplan/contexts/floorplan.context";
import { FloorplanContextProvider } from "@/design-system/components/floorplan/contexts/floorplan.provider";
import type {
  FloorplanObjectTemplate,
  FloorplanProps,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { getStairwellHolesForFloor } from "@/design-system/components/floorplan/utils/floorplan.geometry.utils";
import { Box } from "@/design-system/components/layout/box/box";
import { Center } from "@/design-system/components/layout/center/center";
import { useContainerContext } from "@/design-system/components/layout/container/container.context";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { Presence } from "@chakra-ui/react";
import { useState } from "react";

export const Floorplan = (props: FloorplanProps) => {
  // Props
  const { height = "560px", showTitle } = props;

  return (
    <FloorplanContextProvider {...props}>
      <FloorplanContent height={height} showTitle={showTitle} />
    </FloorplanContextProvider>
  );
};

const FloorplanContent = (props: {
  height: string | number;
  showTitle?: boolean;
}) => {
  // Props
  const { height, showTitle } = props;

  // Contexts
  const floorplanContext = useFloorplanContext();
  const { isSmContainer } = useContainerContext();

  // States — keep last selected object mounted during exit animation
  const isObjectPanelOpen = Boolean(
    floorplanContext.editableObjects &&
    floorplanContext.selectedObject &&
    !floorplanContext.activePlacementType &&
    !floorplanContext.isMoveBuildingMode,
  );
  const [lastPanelObject, setLastPanelObject] =
    useState<PlacedFloorplanObject | null>(floorplanContext.selectedObject);
  const [lastPanelTemplate, setLastPanelTemplate] = useState<
    FloorplanObjectTemplate | undefined
  >(floorplanContext.selectedTemplate);

  if (
    floorplanContext.selectedObject &&
    floorplanContext.selectedObject !== lastPanelObject
  ) {
    setLastPanelObject(floorplanContext.selectedObject);
    setLastPanelTemplate(floorplanContext.selectedTemplate);
  }
  const { isFullscreen } = floorplanContext;
  const shouldShowTitle = showTitle ?? !floorplanContext.isViewOnly;

  return (
    <VStack
      pos={isFullscreen ? "fixed" : undefined}
      inset={isFullscreen ? 0 : undefined}
      zIndex={isFullscreen ? 1000 : undefined}
      bg={isFullscreen ? "bg.body" : undefined}
      p={isFullscreen ? 3 : undefined}
      h={isFullscreen ? "100dvh" : undefined}
      w={"full"}
      gap={2}
      overflowY={isFullscreen ? "hidden" : "auto"}
    >
      {shouldShowTitle && (
        <Center px={4} mb={2}>
          <P fontWeight={"semibold"}>{floorplanContext.title}</P>
        </Center>
      )}

      <FloorplanTopBar />

      {/* Main Content Area */}
      <HStack
        flexDirection={isSmContainer ? "column-reverse" : "row"}
        align={"stretch"}
        gap={2}
        w={"full"}
        flex={isFullscreen ? 1 : undefined}
        h={isFullscreen ? "full" : isSmContainer ? "auto" : height}
        minH={isFullscreen ? 0 : "440px"}
      >
        {(floorplanContext.editableObjects ||
          floorplanContext.editableStructure) && (
          <Box
            w={isSmContainer ? "full" : "230px"}
            flexShrink={0}
            h={isSmContainer ? (isFullscreen ? "200px" : "240px") : "full"}
            overflow={"hidden"}
          >
            <FloorplanPalette />
          </Box>
        )}

        <Box
          pos={"relative"}
          flex={isFullscreen || !isSmContainer ? 1 : undefined}
          minW={0}
          minH={isFullscreen ? 0 : undefined}
          w={isSmContainer ? "full" : undefined}
          h={isSmContainer ? (isFullscreen ? "full" : "420px") : "full"}
        >
          {floorplanContext.viewMode === "2d" && (
            <Floorplan2DView
              floor={floorplanContext.activeFloor}
              objects={floorplanContext.floorObjects}
              catalog={floorplanContext.catalog}
              selectedObjectId={floorplanContext.selectedObjectId}
              activeTool={floorplanContext.activeTool}
              activePlacementType={floorplanContext.activePlacementType}
              editableStructure={
                floorplanContext.editableStructure &&
                floorplanContext.paletteTab === "structure"
              }
              editableObjects={
                floorplanContext.editableObjects &&
                (floorplanContext.isViewOnly ||
                  floorplanContext.paletteTab === "objects")
              }
              openingWidth={floorplanContext.openingWidth}
              gridSnapStep={floorplanContext.gridSnapStep}
              isSnapEnabled={floorplanContext.isSnapEnabled}
              stairwellHoles={getStairwellHolesForFloor(
                floorplanContext.activeFloor,
                floorplanContext.floors,
              )}
              onSelectObject={floorplanContext.selectObject}
              selectedStructure={floorplanContext.selectedStructure}
              onSelectStructure={floorplanContext.setSelectedStructure}
              onFloorChange={floorplanContext.handleFloorChange}
              onPlaceObject={floorplanContext.handlePlaceObject2D}
              onMoveObject={floorplanContext.handleMoveObject2D}
              onUndoStructure={floorplanContext.undo}
              northAngleDeg={floorplanContext.northAngleDeg}
              onNorthAngleChange={floorplanContext.setNorthAngleDeg}
              isHammerMode={floorplanContext.isHammerMode}
              isEyedropperMode={floorplanContext.isEyedropperMode}
              isMoveBuildingMode={floorplanContext.isMoveBuildingMode}
              onMoveBuilding={floorplanContext.handleMoveBuilding}
              onCancelMoveBuilding={() =>
                floorplanContext.setIsMoveBuildingMode(false)
              }
              allFloors={floorplanContext.floors}
              allObjects={floorplanContext.objects}
              onDeleteObject={floorplanContext.handleDeleteObject}
              showLabels={floorplanContext.showLabels}
              focusRequest={floorplanContext.focusRequest}
              initialCameraState={floorplanContext.camera2D}
              onCameraStateChange={floorplanContext.setCamera2D}
            />
          )}

          {floorplanContext.viewMode === "3d" && (
            <Floorplan3DView
              floors={floorplanContext.floors}
              activeFloorId={floorplanContext.activeFloor.id}
              objects={floorplanContext.objects}
              catalog={floorplanContext.catalog}
              selectedObjectId={floorplanContext.selectedObjectId}
              activePlacementType={floorplanContext.activePlacementType}
              editableObjects={
                floorplanContext.editableObjects &&
                (floorplanContext.isViewOnly ||
                  floorplanContext.paletteTab === "objects")
              }
              gridSnapStep={floorplanContext.gridSnapStep}
              isSnapEnabled={floorplanContext.isSnapEnabled}
              onSelectFloor={floorplanContext.selectFloor}
              onSelectObject={floorplanContext.selectObject}
              onPlaceObject={floorplanContext.handlePlaceObject3D}
              onMoveObject={floorplanContext.handleMoveObject3D}
              onCancelPlacement={() =>
                floorplanContext.setActivePlacementType(null)
              }
              editableStructure={
                floorplanContext.editableStructure &&
                floorplanContext.paletteTab === "structure"
              }
              onFloorChange={floorplanContext.handleFloorChange}
              activeTool={floorplanContext.activeTool}
              onSelectTool={floorplanContext.setActiveTool}
              selectedStructure={floorplanContext.selectedStructure}
              onSelectStructure={floorplanContext.setSelectedStructure}
              openingWidth={floorplanContext.openingWidth}
              northAngleDeg={floorplanContext.northAngleDeg}
              onNorthAngleChange={floorplanContext.setNorthAngleDeg}
              isHammerMode={floorplanContext.isHammerMode}
              isEyedropperMode={floorplanContext.isEyedropperMode}
              isMoveBuildingMode={floorplanContext.isMoveBuildingMode}
              onMoveBuilding={floorplanContext.handleMoveBuilding}
              onCancelMoveBuilding={() =>
                floorplanContext.setIsMoveBuildingMode(false)
              }
              allFloors={floorplanContext.floors}
              allObjects={floorplanContext.objects}
              onDeleteObject={floorplanContext.handleDeleteObject}
              showLabels={floorplanContext.showLabels}
              focusRequest={floorplanContext.focusRequest}
              initialCameraState={floorplanContext.camera3D}
              onCameraStateChange={floorplanContext.setCamera3D}
              default3DConfig={floorplanContext.default3DConfig}
              wallVisibility={floorplanContext.wallVisibility}
              onWallVisibilityChange={floorplanContext.setWallVisibility}
            />
          )}

          {/* Floating Selection Mini-Toolbar */}
          <Presence
            present={isObjectPanelOpen}
            unmountOnExit
            pos={"absolute"}
            top={3}
            right={3}
            maxH={"calc(100% - 24px)"}
            display={"flex"}
            flexDir={"column"}
            overflowY={"auto"}
            overflowX={"hidden"}
            zIndex={15}
            _open={{
              animation: "panel-slide-in-right 225ms ease both",
            }}
            _closed={{
              animation: "panel-slide-out-right 150ms ease both",
              pointerEvents: "none",
            }}
          >
            {lastPanelObject && (
              <FloorplanObjectPanel
                object={lastPanelObject}
                template={lastPanelTemplate}
                floorElevationY={floorplanContext.activeFloor.elevationY}
                onElevationChange={floorplanContext.handleUpdateObjectElevation}
                onRotationChange={floorplanContext.handleUpdateObjectRotation}
                onLabelChange={floorplanContext.handleUpdateObjectLabel}
                onMetaChange={floorplanContext.handleUpdateObjectMeta}
                onRotate={floorplanContext.handleRotateObject}
                onDuplicate={floorplanContext.handleDuplicateObject}
                onDelete={floorplanContext.handleDeleteObject}
                onClose={() => floorplanContext.selectObject(null)}
              />
            )}
          </Presence>
        </Box>
      </HStack>

      {/* Hidden Print Sheet (rendered only during @media print) */}
      <FloorplanPrintSheet
        floors={floorplanContext.floors}
        objects={floorplanContext.objects}
        catalog={floorplanContext.catalog}
        title={floorplanContext.title}
        northAngleDeg={floorplanContext.northAngleDeg}
      />
    </VStack>
  );
};
