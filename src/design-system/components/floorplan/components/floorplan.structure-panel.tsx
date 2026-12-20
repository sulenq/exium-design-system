// src/design-system/components/floorplan/components/floorplan.structure-panel.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { HeaderCloseButton } from "@/design-system/components/button/close-button/close-button";
import {
  DEFAULT_DOOR_WIDTH,
  DEFAULT_STAIR_WIDTH,
  DEFAULT_WINDOW_WIDTH,
  STANDARD_DECORATIVE_BLOCK_HEIGHT,
} from "@/design-system/components/floorplan/constants/floorplan.constants";
import { FLOORPLAN_STRUCTURES } from "@/design-system/components/floorplan/constants/floorplan.structures.constants";
import type {
  FloorRoomLabel2D,
  FloorplanStructurePanelProps,
  StructureToolKey,
} from "@/design-system/components/floorplan/types/floorplan.type";
import {
  getStairDimensions,
  resizeLStair,
  resizeStairThickness,
  resizeStraightStair,
  resizeUStair,
  rotateStair90,
} from "@/design-system/components/floorplan/utils/floorplan.stair-3d.utils";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Field } from "@/design-system/components/input/field/field";
import { Input } from "@/design-system/components/input/input/input";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { ArrowClockwiseIcon, TrashIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

export const FloorplanStructurePanel = (
  props: FloorplanStructurePanelProps,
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
  const radii = useThemeStore((s) => s.theme.radii);

  // Derived Values
  const dims = selectedStair ? getStairDimensions(selectedStair) : null;
  const stairShapeSelected = selectedStair?.shape ?? "stair";

  if (
    !selectedSegment &&
    !selectedOpening &&
    !selectedStair &&
    !selectedBlock &&
    !selectedLabel
  ) {
    return null;
  }

  const ssotKey: StructureToolKey = selectedLabel
    ? "label"
    : (selectedBlock?.kind ??
      selectedStair?.shape ??
      selectedOpening?.opening.kind ??
      selectedSegment?.kind ??
      "wall");
  const label = FLOORPLAN_STRUCTURES[ssotKey].getLabel();
  const hasFormFields = Boolean(
    (selectedLabel && onUpdateLabel) ||
    (selectedOpening && onUpdateOpening) ||
    (selectedBlock && onUpdateBlock) ||
    (selectedStair && dims),
  );

  return (
    <VStack
      layerStyle={"glass"}
      maxW={"200px"}
      maxH={"full"}
      overflow={"hidden"}
      rounded={radii.container}
      pointerEvents={"auto"}
      animation={"panel-slide-in-right 225ms {easings.enter} both"}
    >
      <HStack align={"center"} justify={"space-between"} gap={4} p={2}>
        <P fontSize={"xs"} fontWeight={"semibold"} lineClamp={1} ml={1.5}>
          {label}
        </P>

        <HeaderCloseButton onClick={onClose} />
      </HStack>

      <VScrollContainer flex={1} minH={0} w={"full"} pt={1}>
        {hasFormFields && (
          <VStack p={1}>
            {selectedLabel && onUpdateLabel && (
              <HStack gap={1} align={"center"}>
                <LabelTextField
                  key={selectedLabel.id}
                  label={selectedLabel}
                  onUpdateLabel={onUpdateLabel}
                />
              </HStack>
            )}

            {selectedOpening && onUpdateOpening && (
              <HStack gap={1} align={"center"}>
                <Field label={t["floorplan.dim_width"]()} w={"full"}>
                  <NumberInput
                    size={"sm"}
                    w={"full"}
                    floatingLabel={true}
                    min={0.1}
                    step={0.1}
                    value={String(
                      selectedOpening.opening.width ??
                        (selectedOpening.opening.kind === "door"
                          ? DEFAULT_DOOR_WIDTH
                          : DEFAULT_WINDOW_WIDTH),
                    )}
                    onValueChange={(d) => {
                      const val = Number(d.value);
                      if (Number.isFinite(val) && val >= 0.1) {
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
                    size={"sm"}
                    w={"full"}
                    min={0.1}
                    step={0.1}
                    value={String(selectedBlock.width)}
                    onValueChange={(d) => {
                      const val = Number(d.value);
                      if (Number.isFinite(val) && val >= 0.1) {
                        onUpdateBlock({ ...selectedBlock, width: val });
                      }
                    }}
                  />
                </Field>

                <Field label={t["floorplan.dim_width"]()} w={"full"}>
                  <NumberInput
                    floatingLabel={true}
                    size={"sm"}
                    w={"full"}
                    min={0.1}
                    step={0.1}
                    value={String(selectedBlock.depth)}
                    onValueChange={(d) => {
                      const val = Number(d.value);
                      if (Number.isFinite(val) && val >= 0.1) {
                        onUpdateBlock({ ...selectedBlock, depth: val });
                      }
                    }}
                  />
                </Field>

                <Field label={t["floorplan.dim_height"]()} w={"full"}>
                  <NumberInput
                    floatingLabel={true}
                    size={"sm"}
                    w={"full"}
                    min={0.1}
                    step={0.1}
                    value={String(
                      selectedBlock.height ?? STANDARD_DECORATIVE_BLOCK_HEIGHT,
                    )}
                    onValueChange={(d) => {
                      const val = Number(d.value);
                      if (Number.isFinite(val) && val >= 0.1) {
                        onUpdateBlock({ ...selectedBlock, height: val });
                      }
                    }}
                  />
                </Field>

                <Field label={t["floorplan.dim_elevation"]()} w={"full"}>
                  <NumberInput
                    floatingLabel={true}
                    size={"sm"}
                    w={"full"}
                    min={0}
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
              <VStack gap={1.5} px={1}>
                {(stairShapeSelected === "stair" ||
                  stairShapeSelected === "stair-u") && (
                  <Field label={t["floorplan.dim_length"]()} w={"full"}>
                    <NumberInput
                      floatingLabel={true}
                      size={"sm"}
                      w={"full"}
                      min={1}
                      step={0.1}
                      value={String(dims.length)}
                      onValueChange={(d) => {
                        const val = Number(d.value);
                        if (Number.isFinite(val) && val >= 1) {
                          onUpdateStair(
                            stairShapeSelected === "stair-u"
                              ? resizeUStair(selectedStair, val)
                              : resizeStraightStair(selectedStair, val),
                          );
                        }
                      }}
                    />
                  </Field>
                )}

                {stairShapeSelected === "stair-l" && (
                  <>
                    <Field label={t["floorplan.dim_length"]()} w={"full"}>
                      <NumberInput
                        floatingLabel={true}
                        size={"sm"}
                        w={"full"}
                        min={1}
                        step={0.1}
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
                        size={"sm"}
                        w={"full"}
                        min={1}
                        step={0.1}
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
                  </>
                )}

                <Field label={t["floorplan.dim_thickness"]()} w={"full"}>
                  <NumberInput
                    floatingLabel={true}
                    size={"sm"}
                    w={"full"}
                    min={0.4}
                    step={0.1}
                    value={String(
                      Number(
                        (selectedStair.width || DEFAULT_STAIR_WIDTH).toFixed(2),
                      ),
                    )}
                    onValueChange={(d) => {
                      const val = Number(d.value);
                      if (Number.isFinite(val) && val >= 0.4) {
                        onUpdateStair(resizeStairThickness(selectedStair, val));
                      }
                    }}
                  />
                </Field>
              </VStack>
            )}
          </VStack>
        )}

        <HStack align={"center"} gap={1} p={1} zIndex={2}>
          {selectedBlock && onUpdateBlock && (
            <IconButton
              flex={1}
              layerStyle={"glassGhost"}
              size={"xs"}
              aria-label={t["floorplan.rotate_90"]()}
              tooltip={t["floorplan.rotate_90"]()}
              onClick={() =>
                onUpdateBlock({
                  ...selectedBlock,
                  rotationY: selectedBlock.rotationY - Math.PI / 2,
                })
              }
            >
              <AppIcon icon={ArrowClockwiseIcon} />
            </IconButton>
          )}

          {selectedStair && dims && (
            <IconButton
              flex={1}
              layerStyle={"glassGhost"}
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
            layerStyle={"glassGhost"}
            size={"xs"}
            aria-label={t["floorplan.delete_structure"]()}
            tooltip={t["floorplan.delete_structure"]()}
            onClick={onDelete}
          >
            <AppIcon icon={TrashIcon} />
          </IconButton>
        </HStack>
      </VScrollContainer>
    </VStack>
  );
};

const LabelTextField = (props: {
  label: FloorRoomLabel2D;
  onUpdateLabel: (next: FloorRoomLabel2D) => void;
}) => {
  const { label, onUpdateLabel } = props;
  const [text, setText] = useState(label.text);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <Field label={t["floorplan.label_name"]()} w={"full"}>
      <Input
        size={"xs"}
        w={"full"}
        placeholder={t["floorplan.label_placeholder"]()}
        value={text}
        onChange={(e) => {
          const next = e.target.value;
          setText(next);
          if (timerRef.current !== null) window.clearTimeout(timerRef.current);
          timerRef.current = window.setTimeout(() => {
            onUpdateLabel({ ...label, text: next });
          }, 250);
        }}
      />
    </Field>
  );
};
