// src/design-system/components/floorplan/components/floorplan-3d-structure-toolbar.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { HeaderCloseButton } from "@/design-system/components/button/close-button/close-button";
import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  STANDARD_DECORATIVE_BLOCK_HEIGHT,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import { STRUCTURE_SSOT_REGISTRY } from "@/design-system/components/floorplan/registries/structure-ssot.registry";
import type { FloorplanStructureToolbarProps } from "@/design-system/components/floorplan/types/floorplan.type";
import {
  getStairDimensions,
  resizeLStair,
  resizeStraightStair,
  resizeUStair,
  rotateStair90,
} from "@/design-system/components/floorplan/utils/floorplan-stair-3d.utils";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Field } from "@/design-system/components/input/field/field";
import { Input } from "@/design-system/components/input/input/input";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { ArrowClockwiseIcon, TrashIcon } from "@phosphor-icons/react";

export const FloorplanStructureToolbar = (
  props: FloorplanStructureToolbarProps,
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

  const getLabelKey = (): keyof typeof STRUCTURE_SSOT_REGISTRY => {
    if (selectedLabel) return "label";
    if (selectedBlock) return `block-${selectedBlock.kind}`;
    if (selectedStair) {
      if (stairShapeSelected === "l-shape") return "stair-l";
      if (stairShapeSelected === "u-shape") return "stair-u";
      return "stair";
    }
    if (selectedOpening) return selectedOpening.opening.kind;
    return selectedSegment?.kind ?? "wall";
  };
  const label = STRUCTURE_SSOT_REGISTRY[getLabelKey()].getLabel();

  return (
    <VStack
      layerStyle={"glass"}
      maxW={"200px"}
      rounded={theme.radii.container}
      pointerEvents={"auto"}
    >
      <HStack align={"center"} justify={"space-between"} p={2}>
        <P fontSize={"xs"} fontWeight={"semibold"} lineClamp={1} pl={1}>
          {label}
        </P>

        <HeaderCloseButton onClick={onClose} />
      </HStack>

      <VStack p={1}>
        {selectedLabel && onUpdateLabel && (
          <HStack gap={1} align={"center"}>
            <Field label={t["floorplan.label_name"]()} w={"full"}>
              <Input
                size={"xs"}
                w={"full"}
                placeholder={t["floorplan.label_placeholder"]()}
                value={selectedLabel.text}
                onChange={(e) =>
                  onUpdateLabel({ ...selectedLabel, text: e.target.value })
                }
              />
            </Field>
          </HStack>
        )}

        {selectedOpening && onUpdateOpening && (
          <HStack gap={1} align={"center"}>
            <Field label={t["floorplan.dim_width"]()} w={"full"}>
              <NumberInput
                size={"xs"}
                w={"full"}
                floatingLabel={true}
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
            </Field>
          </HStack>
        )}

        {selectedBlock && onUpdateBlock && (
          <VStack gap={1.5}>
            <Field label={t["floorplan.dim_length"]()} w={"full"}>
              <NumberInput
                floatingLabel={true}
                size={"xs"}
                w={"full"}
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
            </Field>

            <Field label={t["floorplan.dim_width"]()} w={"full"}>
              <NumberInput
                floatingLabel={true}
                size={"xs"}
                w={"full"}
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
            </Field>

            <Field label={t["floorplan.dim_height"]()} w={"full"}>
              <NumberInput
                floatingLabel={true}
                size={"xs"}
                w={"full"}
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
            </Field>

            <Field label={"Elev"} w={"full"}>
              <NumberInput
                floatingLabel={true}
                size={"xs"}
                w={"full"}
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
            </Field>
          </VStack>
        )}

        {selectedStair && dims && (
          <>
            {(stairShapeSelected === "straight" ||
              stairShapeSelected === "u-shape") && (
              <VStack gap={1.5}>
                <Field label={t["floorplan.dim_length"]()} w={"full"}>
                  <NumberInput
                    floatingLabel={true}
                    size={"xs"}
                    w={"full"}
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
                </Field>
              </VStack>
            )}

            {stairShapeSelected === "l-shape" && (
              <VStack gap={1.5} px={1}>
                <Field label={t["floorplan.dim_length"]()} w={"full"}>
                  <NumberInput
                    floatingLabel={true}
                    size={"xs"}
                    w={"full"}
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
                </Field>

                <Field label={t["floorplan.dim_width"]()} w={"full"}>
                  <NumberInput
                    floatingLabel={true}
                    size={"xs"}
                    w={"full"}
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
                </Field>
              </VStack>
            )}
          </>
        )}
      </VStack>

      <HStack align={"center"} gap={1} p={1} zIndex={2}>
        {selectedBlock && onUpdateBlock && (
          <IconButton
            flex={1}
            size={"xs"}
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
        )}

        {selectedStair && dims && (
          <IconButton
            flex={1}
            size={"xs"}
            aria-label={t["floorplan.rotate_90"]()}
            tooltip={t["floorplan.rotate_90"]()}
            onClick={() => onUpdateStair(rotateStair90(selectedStair))}
          >
            <AppIcon icon={ArrowClockwiseIcon} />
          </IconButton>
        )}

        <IconButton
          flex={1}
          size={"xs"}
          aria-label={t["floorplan.delete_structure"]()}
          tooltip={t["floorplan.delete_structure"]()}
          onClick={onDelete}
        >
          <AppIcon icon={TrashIcon} />
        </IconButton>
      </HStack>
    </VStack>
  );
};
