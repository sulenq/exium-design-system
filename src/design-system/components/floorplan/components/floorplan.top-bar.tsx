// src/design-system/components/floorplan/components/floorplan-top-bar.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { StateNoData } from "@/design-system/components/feedback/state-no-data/state.no-data";
import { FloorplanFloorManager } from "@/design-system/components/floorplan/components/floorplan.floor-manager";
import { useFloorplanContext } from "@/design-system/components/floorplan/contexts/floorplan.context";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { FocusSelectInput } from "@/design-system/components/input/focus-select/focus-select";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import {
  HScrollContainer,
  VScrollContainer,
} from "@/design-system/components/layout/scroll-container/scroll-container";
import { Separator } from "@/design-system/components/layout/separator/separator";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { Popover } from "@/design-system/components/overlay/popover/popover";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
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
  EraserIcon,
  EyeIcon,
  EyedropperIcon,
  GridNineIcon,
  HammerIcon,
  MagnetIcon,
  MagnifyingGlassIcon,
  PrinterIcon,
  TagIcon,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";

export const FloorplanTopBar = () => {
  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  // States
  const labelSearchModal = usePopDisclosure({
    modalKey: "floorplan-label-search",
  });
  const [labelQuery, setLabelQuery] = useState("");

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
    showLabels,
    setShowLabels,
    isSnapEnabled,
    setIsSnapEnabled,
    focusFloorLabel,
    toggleViewOnly: onToggleViewOnly,
    setViewMode: onViewModeChange,
    isHammerMode,
    isEyedropperMode,
    setIsEyedropperMode: onToggleEyedropper,
    handleBulldozeFloorOnly: onBulldozeFloorOnly,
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
    !isEyedropperMode &&
    !isMoveBuildingMode;

  // Derived Values
  const indexedLabels = useMemo(
    () =>
      sortedFloors.flatMap((fl) =>
        (fl.labels ?? []).map((lbl) => ({
          floor: fl,
          label: lbl,
        })),
      ),
    [sortedFloors],
  );
  const filteredLabels = useMemo(() => {
    const q = labelQuery.trim().toLowerCase();
    if (!q) return indexedLabels;
    return indexedLabels.filter(
      (item) =>
        item.label.text.toLowerCase().includes(q) ||
        item.floor.name.toLowerCase().includes(q) ||
        `lt ${item.floor.level}`.includes(q) ||
        `lt. ${item.floor.level}`.includes(q),
    );
  }, [indexedLabels, labelQuery]);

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
        rounded={radii.container}
        border={"1px solid"}
        borderColor={"border.subtle"}
      >
        {/* Floor select */}
        <FocusSelectInput
          modalKey={"floorplan-floor-select"}
          size={"sm"}
          clearable={false}
          options={[...sortedFloors].reverse().map((fl) => ({
            value: fl.id,
            label: `Lt.${fl.level} - ${fl.name}`,
          }))}
          value={activeFloor.id}
          onValueChange={(next) => {
            if (next) onSelectFloor(next);
          }}
          variant={"ghost"}
          w={"176px"}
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
          rounded={radii.container}
          border={"1px solid"}
          borderColor={"border.subtle"}
        >
          {onSelectPointer && (
            <IconButton
              size={"xs"}
              variant={isPointerActive ? "subtle" : "ghost"}
              primary={isPointerActive}
              aria-label={t["floorplan.tool_select"]()}
              tooltip={t["floorplan.tool_select"]()}
              onClick={onSelectPointer}
            >
              <AppIcon
                icon={CursorIcon}
                weight={isPointerActive ? "fill" : undefined}
              />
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

          <Separator orientation={"vertical"} my={1} />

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
            variant={isMoveBuildingMode ? "subtle" : "ghost"}
            primary={isMoveBuildingMode}
            aria-pressed={isMoveBuildingMode}
            aria-label={t["floorplan.move_building"]()}
            tooltip={t["floorplan.move_building"]()}
            onClick={() => onToggleMoveBuilding(!isMoveBuildingMode)}
          >
            <AppIcon
              icon={ArrowsOutCardinalIcon}
              weight={isMoveBuildingMode ? "fill" : undefined}
            />
          </IconButton>

          {/* Toggle grid & midpoint snap vs free placement */}
          <IconButton
            size={"xs"}
            variant={isSnapEnabled ? "subtle" : "ghost"}
            primary={isSnapEnabled}
            aria-pressed={isSnapEnabled}
            aria-label={
              isSnapEnabled
                ? t["floorplan.snap_on"]()
                : t["floorplan.snap_off"]()
            }
            tooltip={
              isSnapEnabled
                ? t["floorplan.snap_on"]()
                : t["floorplan.snap_off"]()
            }
            onClick={() => setIsSnapEnabled(!isSnapEnabled)}
          >
            <AppIcon
              icon={MagnetIcon}
              weight={isSnapEnabled ? "fill" : undefined}
            />
          </IconButton>

          <IconButton
            size={"xs"}
            variant={isEyedropperMode ? "subtle" : "ghost"}
            primary={isEyedropperMode}
            aria-pressed={isEyedropperMode}
            aria-label={"Eyedropper"}
            tooltip={
              "Eyedropper (Klik object/structure untuk duplikat tool & properti)"
            }
            onClick={() => onToggleEyedropper(!isEyedropperMode)}
          >
            <AppIcon
              icon={EyedropperIcon}
              weight={isEyedropperMode ? "fill" : undefined}
            />
          </IconButton>

          <IconButton
            size={"xs"}
            variant={isHammerMode ? "subtle" : "ghost"}
            colorPalette={isHammerMode ? "red" : undefined}
            aria-pressed={isHammerMode}
            aria-label={t["floorplan.hammer"]()}
            tooltip={t["floorplan.hammer_hint"]()}
            onClick={() => onToggleHammer?.(!isHammerMode)}
          >
            <AppIcon
              icon={HammerIcon}
              weight={isHammerMode ? "fill" : undefined}
            />
          </IconButton>

          {/* Bulldoze floor only */}
          <IconButton
            size={"xs"}
            variant={"ghost"}
            colorPalette={"red"}
            aria-label={t["floorplan.bulldoze_floor_only"]()}
            tooltip={t["floorplan.bulldoze_floor_only"]()}
            onClick={onBulldozeFloorOnly}
          >
            <AppIcon icon={EraserIcon} />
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
        rounded={radii.container}
        border={"1px solid"}
        borderColor={"border.subtle"}
      >
        <Tooltip content={t["floorplan.search_rooms_tooltip"]()}>
          <IconButton
            size={"xs"}
            variant={labelSearchModal.isOpen ? "subtle" : "ghost"}
            primary={labelSearchModal.isOpen}
            aria-label={t["floorplan.search_rooms_tooltip"]()}
            onClick={() => labelSearchModal.open()}
          >
            <AppIcon
              icon={MagnifyingGlassIcon}
              weight={labelSearchModal.isOpen ? "fill" : undefined}
            />
          </IconButton>
        </Tooltip>

        <IconButton
          size={"xs"}
          variant={showLabels ? "subtle" : "ghost"}
          primary={showLabels}
          aria-pressed={showLabels}
          aria-label={t["floorplan.toggle_labels"]()}
          tooltip={t["floorplan.toggle_labels"]()}
          onClick={() => setShowLabels(!showLabels)}
        >
          <AppIcon icon={TagIcon} weight={showLabels ? "fill" : undefined} />
        </IconButton>

        <Modal.Root
          modalKey={labelSearchModal.modalKey}
          opened={labelSearchModal.isOpen}
          close={labelSearchModal.close}
          size={"sm"}
        >
          <Modal.Content>
            <Modal.Header>
              <P fontWeight={"semibold"}>
                {t["floorplan.search_rooms_tooltip"]()}
              </P>

              <Modal.CloseButton />
            </Modal.Header>

            <Modal.Body p={0}>
              {!isEmptyArray(filteredLabels) && (
                <VScrollContainer maxH={"320px"} gap={4} w={"full"} p={4}>
                  <SearchInput
                    size={"sm"}
                    w={"full"}
                    placeholder={t["floorplan.search_labels"]()}
                    value={labelQuery}
                    onValueChange={setLabelQuery}
                  />

                  {isEmptyArray(filteredLabels) && (
                    <StateNoData
                      title={t["floorplan.no_labels_found"]()}
                      py={4}
                    />
                  )}

                  <VStack gap={1}>
                    {filteredLabels.map(({ floor, label }) => (
                      <Button
                        key={`${floor.id}-${label.id}`}
                        size={"sm"}
                        variant={"ghost"}
                        justifyContent={"space-between"}
                        w={"full"}
                        px={2}
                        gap={2}
                        onClick={() => {
                          focusFloorLabel(floor.id, label.id);
                          labelSearchModal.close();
                        }}
                      >
                        <HStack gap={1.5} align={"center"} minW={0}>
                          <P fontSize={"xs"} lineClamp={1} noTooltip={true}>
                            {label.text}
                          </P>
                        </HStack>

                        <Badge variant={"subtle"} flexShrink={0}>
                          {`Lt. ${floor.level} · ${floor.name}`}
                        </Badge>
                      </Button>
                    ))}
                  </VStack>
                </VScrollContainer>
              )}
            </Modal.Body>
          </Modal.Content>
        </Modal.Root>

        {hasAnyEditPermission && (
          <IconButton
            size={"xs"}
            variant={isViewOnly ? "subtle" : "ghost"}
            primary={isViewOnly}
            tooltip={t["floorplan.view_only"]()}
            onClick={() => onToggleViewOnly(!isViewOnly)}
          >
            <AppIcon icon={EyeIcon} weight={isViewOnly ? "fill" : undefined} />
          </IconButton>
        )}

        <IconButton
          size={"xs"}
          variant={isFullscreen ? "subtle" : "ghost"}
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
          <AppIcon
            icon={isFullscreen ? CornersInIcon : CornersOutIcon}
            weight={isFullscreen ? "fill" : undefined}
          />
        </IconButton>

        <IconButton
          size={"xs"}
          variant={"ghost"}
          loading={isPrinting}
          onClick={onPrint}
          tooltip={t["floorplan.print"]()}
        >
          <AppIcon icon={PrinterIcon} />
        </IconButton>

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
