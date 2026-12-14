// src/design-system/components/floorplan/components/floorplan-3d-structure-toolbar.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  STANDARD_DECORATIVE_BLOCK_HEIGHT,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import { STRUCTURE_SSOT_REGISTRY } from "@/design-system/components/floorplan/registries/structure-ssot.registry";
import type { Floorplan3DStructureToolbarProps } from "@/design-system/components/floorplan/types/floorplan.type";
import {
  getStairDimensions,
  resizeLStair,
  resizeStraightStair,
  resizeUStair,
  rotateStair90,
} from "@/design-system/components/floorplan/utils/floorplan-stair-3d.utils";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Input } from "@/design-system/components/input/input/input";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { ArrowClockwiseIcon, TrashIcon, XIcon } from "@phosphor-icons/react";

export const Floorplan3DStructureToolbar = (
  props: Floorplan3DStructureToolbarProps,
) => {
  // Props
  const {
    selectedSegment,
    selectedOpening,
    selectedStair,
    selectedBlock,
    selectedLabel,
    onUpdateStair,
    onUpdateBlock,
    onUpdateLabel,
    onUpdateOpening,
    onDelete,
    onClose,
  } = props;

  // Stores
  const { theme } = useThemeStore();

  // Derived Values
  const dims = selectedStair ? getStairDimensions(selectedStair) : null;
  const stairShapeSelected = selectedStair?.shape ?? "straight";

  if (
    !selectedSegment &&
    !selectedOpening &&
    !selectedStair &&
    !selectedBlock &&
    !selectedLabel
  ) {
    return null;
  }

  const label = selectedLabel
    ? STRUCTURE_SSOT_REGISTRY.label.getLabel()
    : selectedBlock
    ? selectedBlock.kind === "ramp"
      ? STRUCTURE_SSOT_REGISTRY["block-ramp"].getLabel()
      : selectedBlock.kind === "cylinder"
        ? STRUCTURE_SSOT_REGISTRY["block-cylinder"].getLabel()
        : selectedBlock.kind === "prism"
          ? STRUCTURE_SSOT_REGISTRY["block-prism"].getLabel()
          : STRUCTURE_SSOT_REGISTRY["block-cube"].getLabel()
    : selectedStair
    ? stairShapeSelected === "l-shape"
      ? STRUCTURE_SSOT_REGISTRY["stair-l"].getLabel()
      : stairShapeSelected === "u-shape"
        ? STRUCTURE_SSOT_REGISTRY["stair-u"].getLabel()
        : STRUCTURE_SSOT_REGISTRY.stair.getLabel()
    : selectedOpening
      ? selectedOpening.opening.kind === "door"
        ? STRUCTURE_SSOT_REGISTRY.door.getLabel()
        : STRUCTURE_SSOT_REGISTRY.window.getLabel()
      : selectedSegment?.kind === "fence"
        ? STRUCTURE_SSOT_REGISTRY.fence.getLabel()
        : selectedSegment?.kind === "glass-wall"
          ? STRUCTURE_SSOT_REGISTRY["glass-wall"].getLabel()
          : STRUCTURE_SSOT_REGISTRY.wall.getLabel();

  return (
    <HStack
      layerStyle={"glass"}
      gap={1}
      p={1}
      align={"center"}
      flexWrap={"wrap"}
      maxW={"calc(100vw - 24px)"}
      rounded={theme.radii.container}
      pointerEvents={"auto"}
      wrap={"wrap"}
    >
      <P fontSize={"xs"} fontWeight={"semibold"} lineClamp={1} mx={3}>
        {label}
      </P>

      {selectedLabel && onUpdateLabel && (
        <HStack gap={1} align={"center"} px={1}>
          <P fontSize={"xs"} color={"fg.muted"}>
            {t["floorplan.label_name"]()}
          </P>
          <Input
            size={"xs"}
            w={"160px"}
            floatingLabel={false}
            placeholder={t["floorplan.label_placeholder"]()}
            value={selectedLabel.text}
            onChange={(e) =>
              onUpdateLabel({ ...selectedLabel, text: e.target.value })
            }
          />
        </HStack>
      )}

      {selectedOpening && onUpdateOpening && (
        <HStack gap={1} align={"center"} px={1}>
          <P fontSize={"xs"} color={"fg.muted"}>
            {t["floorplan.dim_width"]()}
          </P>
          <NumberInput
            size={"xs"}
            w={"76px"}
            min={0.5}
            max={5}
            step={0.1}
            value={String(
              selectedOpening.opening.width ??
                (selectedOpening.opening.kind === "door"
                  ? DEFAULT_DOOR_WIDTH
                  : DEFAULT_WINDOW_WIDTH),
            )}
            onValueChange={(d) => {
              const val = Number(d.value);
              if (Number.isFinite(val) && val >= 0.5) {
                onUpdateOpening(
                  { ...selectedOpening.opening, width: val },
                  selectedOpening.segmentId,
                );
              }
            }}
          />
        </HStack>
      )}

      {selectedBlock && onUpdateBlock && (
        <HStack gap={1} align={"center"} px={1}>
          <P fontSize={"xs"} color={"fg.muted"}>
            {t["floorplan.dim_length"]()}
          </P>
          <NumberInput
            size={"xs"}
            w={"76px"}
            min={0.5}
            max={20}
            step={0.5}
            value={String(selectedBlock.width)}
            onValueChange={(d) => {
              const val = Number(d.value);
              if (Number.isFinite(val) && val >= 0.5) {
                onUpdateBlock({ ...selectedBlock, width: val });
              }
            }}
          />
          <P fontSize={"xs"} color={"fg.muted"}>
            {t["floorplan.dim_width"]()}
          </P>
          <NumberInput
            size={"xs"}
            w={"76px"}
            min={0.5}
            max={20}
            step={0.5}
            value={String(selectedBlock.depth)}
            onValueChange={(d) => {
              const val = Number(d.value);
              if (Number.isFinite(val) && val >= 0.5) {
                onUpdateBlock({ ...selectedBlock, depth: val });
              }
            }}
          />
          <P fontSize={"xs"} color={"fg.muted"}>
            {t["floorplan.dim_height"]()}
          </P>
          <NumberInput
            size={"xs"}
            w={"76px"}
            min={0.2}
            max={10}
            step={0.1}
            value={String(
              selectedBlock.height ?? STANDARD_DECORATIVE_BLOCK_HEIGHT,
            )}
            onValueChange={(d) => {
              const val = Number(d.value);
              if (Number.isFinite(val) && val >= 0.2) {
                onUpdateBlock({ ...selectedBlock, height: val });
              }
            }}
          />
          <P fontSize={"xs"} color={"fg.muted"}>
            {"Elev"}
          </P>
          <NumberInput
            size={"xs"}
            w={"76px"}
            min={0}
            max={10}
            step={0.1}
            value={String(selectedBlock.elevation ?? 0)}
            onValueChange={(d) => {
              const val = Number(d.value);
              if (Number.isFinite(val) && val >= 0) {
                onUpdateBlock({ ...selectedBlock, elevation: val });
              }
            }}
          />
          <IconButton
            size={"xs"}
            variant={"ghost"}
            layerStyle={"glassGhost"}
            aria-label={t["floorplan.rotate_90"]()}
            tooltip={t["floorplan.rotate_90"]()}
            onClick={() =>
              onUpdateBlock({
                ...selectedBlock,
                rotationY: selectedBlock.rotationY + Math.PI / 2,
              })
            }
          >
            <AppIcon icon={ArrowClockwiseIcon} />
          </IconButton>
        </HStack>
      )}

      {selectedStair && dims && (
        <>
          {(stairShapeSelected === "straight" ||
            stairShapeSelected === "u-shape") && (
            <HStack gap={1} align={"center"} px={1}>
              <P fontSize={"xs"} color={"fg.muted"}>
                {t["floorplan.dim_length"]()}
              </P>
              <NumberInput
                size={"xs"}
                w={"76px"}
                min={1}
                max={20}
                step={0.5}
                value={String(dims.length)}
                onValueChange={(d) => {
                  const val = Number(d.value);
                  if (Number.isFinite(val) && val >= 1) {
                    onUpdateStair(
                      stairShapeSelected === "u-shape"
                        ? resizeUStair(selectedStair, val)
                        : resizeStraightStair(selectedStair, val),
                    );
                  }
                }}
              />
            </HStack>
          )}

          {stairShapeSelected === "l-shape" && (
            <HStack gap={1} align={"center"} px={1}>
              <P fontSize={"xs"} color={"fg.muted"}>
                {t["floorplan.dim_length"]()}
              </P>
              <NumberInput
                size={"xs"}
                w={"76px"}
                min={1}
                max={20}
                step={0.5}
                value={String(dims.lengthX)}
                onValueChange={(d) => {
                  const val = Number(d.value);
                  if (Number.isFinite(val) && val >= 1) {
                    onUpdateStair(
                      resizeLStair(selectedStair, val, dims.lengthY),
                    );
                  }
                }}
              />
              <P fontSize={"xs"} color={"fg.muted"}>
                {t["floorplan.dim_width"]()}
              </P>
              <NumberInput
                size={"xs"}
                w={"76px"}
                min={1}
                max={20}
                step={0.5}
                value={String(dims.lengthY)}
                onValueChange={(d) => {
                  const val = Number(d.value);
                  if (Number.isFinite(val) && val >= 1) {
                    onUpdateStair(
                      resizeLStair(selectedStair, dims.lengthX, val),
                    );
                  }
                }}
              />
            </HStack>
          )}

          <IconButton
            size={"xs"}
            variant={"ghost"}
            layerStyle={"glassGhost"}
            aria-label={t["floorplan.rotate_90"]()}
            tooltip={t["floorplan.rotate_90"]()}
            onClick={() => onUpdateStair(rotateStair90(selectedStair))}
          >
            <AppIcon icon={ArrowClockwiseIcon} />
          </IconButton>
        </>
      )}

      <IconButton
        size={"xs"}
        variant={"ghost"}
        layerStyle={"glassGhost"}
        colorPalette={"red"}
        aria-label={t["floorplan.delete_structure"]()}
        tooltip={t["floorplan.delete_structure"]()}
        onClick={onDelete}
      >
        <AppIcon icon={TrashIcon} />
      </IconButton>

      <IconButton
        size={"xs"}
        variant={"ghost"}
        layerStyle={"glassGhost"}
        aria-label={t["floorplan.close_selection"]()}
        tooltip={t["floorplan.close_selection"]()}
        onClick={onClose}
      >
        <AppIcon icon={XIcon} />
      </IconButton>
    </HStack>
  );
};
