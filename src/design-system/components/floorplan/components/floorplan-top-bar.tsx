// src/design-system/components/floorplan/components/floorplan-top-bar.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { FloorplanFloorManager } from "@/design-system/components/floorplan/components/floorplan-floor-manager";
import { useFloorplanContext } from "@/design-system/components/floorplan/contexts/floorplan.context";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { FocusSelectInput } from "@/design-system/components/input/focus-select/focus-select";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { HScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { Popover } from "@/design-system/components/overlay/popover/popover";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import {
  ArrowUUpLeftIcon,
  ArrowUUpRightIcon,
  ArrowsOutCardinalIcon,
  BulldozerIcon,
  CaretDownIcon,
  CaretUpIcon,
  CornersInIcon,
  CornersOutIcon,
  CursorIcon,
  EyeIcon,
  GridNineIcon,
  HammerIcon,
  PrinterIcon,
} from "@phosphor-icons/react";

export const FloorplanTopBar = () => {
  // Stores
  const { theme } = useThemeStore();

  // Contexts
  const {
    floors,
    sortedFloors,
    activeFloor,
    activeFloorIndex,
    objects,
    editableStructure,
    hasAnyEditPermission,
    isViewOnly,
    viewMode,
    isPrinting,
    isFullscreen,
    selectFloor: onSelectFloor,
    selectObject,
    commitFloors: onCommitFloors,
    commitObjects: onCommitObjects,
    lotSize,
    handleLotSizeChange: onLotSizeChange,
    print: onPrint,
    toggleFullscreen,
    toggleViewOnly: onToggleViewOnly,
    setViewMode: onViewModeChange,
    isHammerMode,
    setIsHammerMode,
    isMoveBuildingMode,
    setIsMoveBuildingMode,
    handleBulldozeFloor: onBulldozeFloor,
    canUndo,
    undo: onUndo,
    canRedo,
    redo: onRedo,
    activeTool,
    activePlacementType,
    setActiveTool,
    setActivePlacementType,
  } = useFloorplanContext();
  const isPointerActive =
    activeTool === "select" &&
    !activePlacementType &&
    !isHammerMode &&
    !isMoveBuildingMode;

  // Handlers
  const onSelectPointer = () => {
    setIsHammerMode(false);
    setIsMoveBuildingMode(false);
    setActiveTool("select");
    setActivePlacementType(null);
  };
  const onToggleHammer = (next: boolean) => {
    setIsHammerMode(next);
    setIsMoveBuildingMode(false);
    setActiveTool("select");
    setActivePlacementType(null);
    if (next) {
      selectObject(null);
    }
  };
  const onToggleMoveBuilding = (next: boolean) => {
    setIsMoveBuildingMode(next);
    setIsHammerMode(false);
    setActiveTool("select");
    setActivePlacementType(null);
    if (next) {
      selectObject(null);
    }
  };

  return (
    <HScrollContainer
      showScrollButtons
      w={"full"}
      justify={"space-between"}
      align={"center"}
      gap={2}
    >
      {/* Floor control */}
      <HStack
        flexShrink={0}
        align={"center"}
        gap={1}
        p={1}
        rounded={theme.radii.container}
        border={"1px solid"}
        borderColor={"border.subtle"}
      >
        {/* Floor select */}
        <FocusSelectInput
          modalKey={"floorplan-floor-select"}
          size={"sm"}
          clearable={false}
          options={floors.map((fl) => ({
            value: fl.id,
            label: `Lt.${fl.level} - ${fl.name}`,
          }))}
          value={activeFloor.id}
          onValueChange={(next) => {
            if (next) onSelectFloor(next);
          }}
          variant={"ghost"}
          w={"226px"}
        />

        {/* Floor stepper */}
        <IconButton
          size={"xs"}
          aria-label={t["floorplan.floor_prev"]()}
          tooltip={t["floorplan.floor_prev"]()}
          disabled={activeFloorIndex <= 0}
          onClick={() => onSelectFloor(sortedFloors[activeFloorIndex - 1].id)}
        >
          <AppIcon icon={CaretDownIcon} />
        </IconButton>

        <IconButton
          size={"xs"}
          aria-label={t["floorplan.floor_next"]()}
          tooltip={t["floorplan.floor_next"]()}
          disabled={activeFloorIndex >= sortedFloors.length - 1}
          onClick={() => onSelectFloor(sortedFloors[activeFloorIndex + 1].id)}
        >
          <AppIcon icon={CaretUpIcon} />
        </IconButton>

        {/* Floor manager */}
        {editableStructure && (
          <FloorplanFloorManager
            floors={floors}
            objects={objects}
            activeFloorId={activeFloor.id}
            onCommit={(nextFloors, nextObjects, nextActiveId) => {
              onCommitFloors(nextFloors, true);
              onCommitObjects(nextObjects, false);
              if (nextActiveId) onSelectFloor(nextActiveId);
            }}
          />
        )}
      </HStack>

      {/* Lot control */}
      {hasAnyEditPermission && !isViewOnly && (
        <HStack
          flexShrink={0}
          align={"center"}
          gap={1}
          p={1}
          rounded={theme.radii.container}
          border={"1px solid"}
          borderColor={"border.subtle"}
        >
          {onSelectPointer && (
            <IconButton
              size={"xs"}
              variant={isPointerActive ? "solid" : "ghost"}
              primary={isPointerActive}
              aria-label={t["floorplan.tool_select"]()}
              tooltip={t["floorplan.tool_select"]()}
              onClick={onSelectPointer}
            >
              <AppIcon icon={CursorIcon} />
            </IconButton>
          )}

          {onUndo && (
            <IconButton
              size={"xs"}
              variant={"ghost"}
              disabled={!canUndo}
              aria-label={t["floorplan.undo_structure"]()}
              tooltip={t["floorplan.undo_structure"]()}
              onClick={onUndo}
            >
              <AppIcon icon={ArrowUUpLeftIcon} />
            </IconButton>
          )}

          {onRedo && (
            <IconButton
              size={"xs"}
              variant={"ghost"}
              disabled={!canRedo}
              aria-label={t["floorplan.redo"]()}
              tooltip={t["floorplan.redo"]()}
              onClick={onRedo}
            >
              <AppIcon icon={ArrowUUpRightIcon} />
            </IconButton>
          )}

          <Separator />

          {/* Floor dimension */}
          <Popover.Root>
            <Popover.Trigger>
              <Tooltip content={t["floorplan.dimensions"]()}>
                <IconButton size={"xs"}>
                  <AppIcon icon={GridNineIcon} />
                </IconButton>
              </Tooltip>
            </Popover.Trigger>

            <Popover.Content>
              <VStack gap={2} p={2}>
                <P fontSize={"xs"} color={"fg.muted"}>
                  {t["floorplan.floor_dimensions"]()}
                </P>

                <HStack align={"center"} gap={2}>
                  <NumberInput
                    size={"xs"}
                    w={"72px"}
                    min={4}
                    max={100}
                    step={1}
                    value={String(lotSize.width)}
                    onValueChange={(d) =>
                      onLotSizeChange(
                        Math.max(4, Number(d.value) || lotSize.width),
                        lotSize.depth,
                      )
                    }
                  />

                  <P fontSize={"xs"} color={"fg.muted"}>
                    {"×"}
                  </P>

                  <NumberInput
                    size={"xs"}
                    w={"72px"}
                    min={4}
                    max={100}
                    step={1}
                    value={String(lotSize.depth)}
                    onValueChange={(d) =>
                      onLotSizeChange(
                        lotSize.width,
                        Math.max(4, Number(d.value) || lotSize.depth),
                      )
                    }
                  />
                </HStack>
              </VStack>
            </Popover.Content>
          </Popover.Root>

          {/* Move entire building within lot */}
          <IconButton
            size={"xs"}
            variant={isMoveBuildingMode ? "solid" : "ghost"}
            primary={isMoveBuildingMode}
            aria-pressed={isMoveBuildingMode}
            aria-label={t["floorplan.move_building"]()}
            tooltip={t["floorplan.move_building"]()}
            onClick={() => onToggleMoveBuilding(!isMoveBuildingMode)}
          >
            <AppIcon icon={ArrowsOutCardinalIcon} />
          </IconButton>

          <IconButton
            size={"xs"}
            variant={isHammerMode ? "solid" : "ghost"}
            colorPalette={isHammerMode ? "red" : undefined}
            aria-pressed={isHammerMode}
            aria-label={t["floorplan.hammer"]()}
            tooltip={t["floorplan.hammer_hint"]()}
            onClick={() => onToggleHammer?.(!isHammerMode)}
          >
            <AppIcon icon={HammerIcon} />
          </IconButton>

          <IconButton
            size={"xs"}
            colorPalette={"red"}
            aria-label={t["floorplan.bulldoze"]()}
            tooltip={t["floorplan.bulldoze_hint"]()}
            onClick={() => onBulldozeFloor?.()}
          >
            <AppIcon icon={BulldozerIcon} />
          </IconButton>
        </HStack>
      )}

      {/* View control */}
      <HStack
        flexShrink={0}
        align={"center"}
        gap={1}
        p={1}
        rounded={theme.radii.container}
        border={"1px solid"}
        borderColor={"border.subtle"}
      >
        {hasAnyEditPermission && (
          <IconButton
            size={"xs"}
            variant={isViewOnly ? "solid" : "ghost"}
            primary={isViewOnly}
            tooltip={t["floorplan.view_only"]()}
            onClick={() => onToggleViewOnly(!isViewOnly)}
          >
            <AppIcon icon={EyeIcon} />
          </IconButton>
        )}

        <IconButton
          size={"xs"}
          variant={"ghost"}
          loading={isPrinting}
          onClick={onPrint}
          tooltip={t["floorplan.print"]()}
        >
          <AppIcon icon={PrinterIcon} />
        </IconButton>

        <IconButton
          size={"xs"}
          variant={isFullscreen ? "solid" : "ghost"}
          primary={isFullscreen}
          aria-pressed={isFullscreen}
          aria-label={
            isFullscreen
              ? t["floorplan.exit_fullscreen"]()
              : t["floorplan.fullscreen"]()
          }
          tooltip={
            isFullscreen
              ? t["floorplan.exit_fullscreen"]()
              : t["floorplan.fullscreen"]()
          }
          onClick={toggleFullscreen}
        >
          <AppIcon icon={isFullscreen ? CornersInIcon : CornersOutIcon} />
        </IconButton>

        {/* <Separator orientation={"horizontal"} w={"1px"} h={"20px"} /> */}

        <SegmentGroupInput
          size={"sm"}
          value={viewMode}
          onValueChange={(e) => {
            if (e.value) onViewModeChange(e.value as "2d" | "3d");
          }}
          options={[
            {
              value: "2d",
              label: t["floorplan.mode_2d"](),
            },
            {
              value: "3d",
              label: t["floorplan.mode_3d"](),
            },
          ]}
          ml={1}
        />
      </HStack>
    </HScrollContainer>
  );
};
