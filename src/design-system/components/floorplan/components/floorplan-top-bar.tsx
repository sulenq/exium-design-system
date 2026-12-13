// src/design-system/components/floorplan/components/floorplan-top-bar.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { FloorplanFloorManager } from "@/design-system/components/floorplan/components/floorplan-floor-manager";
import type { FloorplanTopBarProps } from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { FocusSelectInput } from "@/design-system/components/input/focus-select/focus-select";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { Group } from "@/design-system/components/layout/group/group";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import {
  BulldozerIcon,
  CaretDownIcon,
  CaretUpIcon,
  EyeIcon,
  HammerIcon,
  PrinterIcon,
} from "@phosphor-icons/react";

export const FloorplanTopBar = (props: FloorplanTopBarProps) => {
  // Props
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
    onSelectFloor,
    onCommitFloors,
    onCommitObjects,
    onFloorChange,
    onPrint,
    onToggleViewOnly,
    onViewModeChange,
    isHammerMode = false,
    onToggleHammer,
    onBulldozeFloor,
  } = props;

  // Stores
  const { theme } = useThemeStore();

  return (
    <HStack
      w={"full"}
      justify={"space-between"}
      align={"center"}
      wrap={"wrap"}
      gap={2}
    >
      <HStack
        align={"center"}
        gap={2}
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
          layerStyle={"glassGhost"}
          w={"230px"}
        />

        {/* Floor stepper */}
        <Group gap={1} attached>
          <IconButton
            size={"xs"}
            variant={"outline"}
            aria-label={t["floorplan.floor_prev"]()}
            tooltip={t["floorplan.floor_prev"]()}
            disabled={activeFloorIndex <= 0}
            onClick={() => onSelectFloor(sortedFloors[activeFloorIndex - 1].id)}
          >
            <AppIcon icon={CaretDownIcon} />
          </IconButton>

          <IconButton
            size={"xs"}
            variant={"outline"}
            aria-label={t["floorplan.floor_next"]()}
            tooltip={t["floorplan.floor_next"]()}
            disabled={activeFloorIndex >= sortedFloors.length - 1}
            onClick={() => onSelectFloor(sortedFloors[activeFloorIndex + 1].id)}
          >
            <AppIcon icon={CaretUpIcon} />
          </IconButton>
        </Group>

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

        <HStack gap={1.5} align={"center"} pl={2}>
          <P fontSize={"xs"} color={"fg.muted"}>
            {t["floorplan.floor_dimensions"]()}
          </P>
          <NumberInput
            key={`${activeFloor.id}-width`}
            size={"xs"}
            w={"72px"}
            min={4}
            max={100}
            step={1}
            value={String(activeFloor.width)}
            onValueChange={(d) =>
              onFloorChange({
                ...activeFloor,
                width: Math.max(4, Number(d.value) || activeFloor.width),
              })
            }
          />
          <P fontSize={"xs"} color={"fg.muted"}>
            {"×"}
          </P>
          <NumberInput
            key={`${activeFloor.id}-depth`}
            size={"xs"}
            w={"72px"}
            min={4}
            max={100}
            step={1}
            value={String(activeFloor.depth)}
            onValueChange={(d) =>
              onFloorChange({
                ...activeFloor,
                depth: Math.max(4, Number(d.value) || activeFloor.depth),
              })
            }
          />
        </HStack>
      </HStack>

      <HStack gap={2} align={"center"} wrap={"wrap"}>
        <IconButton
          size={"xs"}
          variant={"outline"}
          loading={isPrinting}
          onClick={onPrint}
          tooltip={t["floorplan.print"]()}
        >
          <AppIcon icon={PrinterIcon} />
        </IconButton>

        {hasAnyEditPermission && !isViewOnly && (
          <HStack gap={1} align={"center"}>
            <IconButton
              size={"xs"}
              variant={isHammerMode ? "solid" : "outline"}
              colorPalette={isHammerMode ? "red" : undefined}
              aria-pressed={isHammerMode}
              aria-label={"Hammer"}
              tooltip={"Hammer (klik untuk hapus)"}
              onClick={() => onToggleHammer?.(!isHammerMode)}
            >
              <AppIcon icon={HammerIcon} />
            </IconButton>

            <IconButton
              size={"xs"}
              variant={"outline"}
              colorPalette={"red"}
              aria-label={"Bulldoze"}
              tooltip={"Bulldoze lantai aktif"}
              onClick={() => onBulldozeFloor?.()}
            >
              <AppIcon icon={BulldozerIcon} />
            </IconButton>
          </HStack>
        )}

        {hasAnyEditPermission && (
          <IconButton
            size={"xs"}
            variant={isViewOnly ? "solid" : "outline"}
            primary={isViewOnly}
            tooltip={t["floorplan.view_only"]()}
            onClick={() => onToggleViewOnly(!isViewOnly)}
          >
            <AppIcon icon={EyeIcon} />
          </IconButton>
        )}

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
        />
      </HStack>
    </HStack>
  );
};
