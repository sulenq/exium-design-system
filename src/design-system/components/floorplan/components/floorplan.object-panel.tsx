// src/design-system/components/floorplan/components/floorplan.object-panel.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { HeaderCloseButton } from "@/design-system/components/button/close-button/close-button";
import {
  getDefaultChairWidth,
  resolveChairMeta,
} from "@/design-system/components/floorplan/models/objects/chair.object";
import { resolveDiningTableMeta } from "@/design-system/components/floorplan/models/objects/dining-table.object";
import { FLOORPLAN_OBJECTS } from "@/design-system/components/floorplan/constants/floorplan.objects.constants";
import type {
  DiningChairVariant,
  DiningTableShape,
  FloorplanObjectPanelProps,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Field } from "@/design-system/components/input/field/field";
import { Input } from "@/design-system/components/input/input/input";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import SelectInput from "@/design-system/components/input/select-input/select-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { Popover } from "@/design-system/components/overlay/popover/popover";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import {
  ArrowClockwiseIcon,
  CopyIcon,
  InfoIcon,
  TrashIcon,
} from "@phosphor-icons/react";

export const FloorplanObjectPanel = (props: FloorplanObjectPanelProps) => {
  // Props
  const {
    object,
    template,
    floorElevationY = 0,
    onElevationChange,
    onRotationChange,
    onLabelChange,
    onMetaChange,
    onRotate,
    onDuplicate,
    onDelete,
    onClose,
  } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  // Derived Values
  const elevation = Math.max(
    0,
    Number((object.y - floorElevationY).toFixed(2)),
  );

  const surfaceLabelMap: Record<string, () => string> = {
    ceiling: t["floorplan.surface_ceiling"],
    wall: t["floorplan.surface_wall"],
    floor_or_wall: t["floorplan.surface_floor_or_wall"],
    floor: t["floorplan.surface_floor"],
  };

  // const activeSurfaceKey =
  //   template?.mountSurface === "floor_or_wall"
  //     ? object.attachedTo
  //       ? "wall"
  //       : "floor"
  //     : (template?.mountSurface ?? "floor");

  // const surfaceLabel = (
  //   surfaceLabelMap[activeSurfaceKey] ?? surfaceLabelMap.floor
  // )();

  const supportedSurfaceLabel = (
    surfaceLabelMap[template?.mountSurface ?? "floor"] ?? surfaceLabelMap.floor
  )();

  const chairVariantOptions = [
    {
      value: "dining",
      label: t["floorplan.chair_variant_standard"](),
    },
    {
      value: "stool",
      label: t["floorplan.chair_variant_stool"](),
    },
    {
      value: "armchair",
      label: t["floorplan.chair_variant_armchair"](),
    },
    {
      value: "sofa",
      label: t["floorplan.chair_variant_sofa"](),
    },
    {
      value: "sofa-arm",
      label: t["floorplan.chair_variant_sofa_arm"](),
    },
  ];

  return (
    <VStack
      layerStyle={"glass"}
      maxW={"200px"}
      maxH={"full"}
      overflow={"hidden"}
      rounded={radii.container}
      pointerEvents={"auto"}
    >
      <HStack align={"center"} justify={"space-between"} gap={4} p={2}>
        <P fontSize={"xs"} fontWeight={"semibold"} lineClamp={1} ml={1.5}>
          {FLOORPLAN_OBJECTS[object.type]?.label ||
            template?.label ||
            object.label ||
            object.type}
        </P>

        <HStack align={"center"} gap={1}>
          <Popover.Root
            positioning={{
              offset: {
                mainAxis: 12,
                crossAxis: -12,
              },
            }}
          >
            <Popover.Trigger>
              <IconButton
                aria-label={t["floorplan.object_specs"]()}
                tooltip={t["floorplan.object_specs"]()}
                size={"2xs"}
                variant={"subtle"}
                bg={"an0"}
                rounded={"full"}
              >
                <AppIcon icon={InfoIcon} />
              </IconButton>
            </Popover.Trigger>

            <Popover.Content w={"280px"} layerStyle={"glass"}>
              <Popover.Body p={3}>
                <VStack gap={4} align={"stretch"}>
                  <P fontSize={"xs"} fontWeight={"semibold"}>
                    {t["floorplan.object_specs"]()}
                  </P>

                  <VStack gap={2}>
                    <HStack justify={"space-between"} gap={2}>
                      <P fontSize={"xs"} color={"fg.muted"}>
                        {t["floorplan.supported_surface"]()}
                      </P>

                      <P fontSize={"xs"}>{supportedSurfaceLabel}</P>
                    </HStack>

                    <HStack justify={"space-between"} gap={2}>
                      <P fontSize={"xs"} color={"fg.muted"}>
                        {t["floorplan.current_position"]()}
                      </P>

                      <P fontSize={"xs"} fontFamily={"mono"}>
                        {`${object.x.toFixed(1)}, ${object.y.toFixed(1)}, ${object.z.toFixed(1)}`}
                      </P>
                    </HStack>
                  </VStack>
                </VStack>
              </Popover.Body>
            </Popover.Content>
          </Popover.Root>

          <HeaderCloseButton onClick={onClose} />
        </HStack>
      </HStack>

      <VScrollContainer flex={1} minH={0} w={"full"} pt={1}>
        {object.type === "dining-table" &&
          onMetaChange &&
          (() => {
            const tableMeta = resolveDiningTableMeta(object.meta);
            const updateTableMeta = (
              patch: Omit<Partial<typeof tableMeta>, "seating"> & {
                seating?: Partial<typeof tableMeta.seating>;
              },
            ) => {
              onMetaChange(object.id, {
                ...tableMeta,
                ...patch,
                seating: {
                  ...tableMeta.seating,
                  ...(patch.seating ?? {}),
                },
              });
            };

            return (
              <VStack gap={1.5} px={1}>
                {onLabelChange && (
                  <Field label={t["floorplan.label_name"]()} w={"full"}>
                    <Input
                      floatingLabel={true}
                      size={"xs"}
                      w={"full"}
                      value={object.label ?? ""}
                      onChange={(e) => onLabelChange(object.id, e.target.value)}
                    />
                  </Field>
                )}

                <Field label={t["floorplan.table_shape_label"]()} w={"full"}>
                  <SelectInput
                    modalKey={`dining-table-shape-${object.id}`}
                    floatingLabel={true}
                    size={"xs"}
                    w={"full"}
                    value={tableMeta.shape}
                    options={[
                      {
                        value: "floating",
                        label: t["floorplan.table_shape_floating"](),
                      },
                      {
                        value: "rectangle",
                        label: t["floorplan.table_shape_box"](),
                      },
                      {
                        value: "ellipse",
                        label: t["floorplan.table_shape_ellipse"](),
                      },
                    ]}
                    onValueChange={(value) => {
                      if (value) {
                        const nextShape = value as DiningTableShape;
                        updateTableMeta(
                          nextShape === "floating"
                            ? { shape: nextShape, depth: 0.5 }
                            : { shape: nextShape },
                        );
                      }
                    }}
                  />
                </Field>

                <Field label={t["floorplan.chair_variant_label"]()} w={"full"}>
                  <SelectInput
                    modalKey={`dining-table-chair-${object.id}`}
                    floatingLabel={true}
                    size={"xs"}
                    w={"full"}
                    value={tableMeta.chairVariant ?? "dining"}
                    options={chairVariantOptions}
                    onValueChange={(value) => {
                      if (value) {
                        updateTableMeta({
                          chairVariant: value as DiningChairVariant,
                        });
                      }
                    }}
                  />
                </Field>

                <HStack gap={1} w={"full"}>
                  <Field label={t["floorplan.dim_width"]()} w={"full"}>
                    <NumberInput
                      floatingLabel={true}
                      size={"xs"}
                      w={"full"}
                      min={0.1}
                      step={0.1}
                      value={String(tableMeta.width)}
                      onValueChange={(d) => {
                        const val = Number(d.value);
                        if (Number.isFinite(val) && val >= 0.1) {
                          updateTableMeta({ width: val });
                        }
                      }}
                    />
                  </Field>

                  <Field label={t["floorplan.dim_length"]()} w={"full"}>
                    <NumberInput
                      floatingLabel={true}
                      size={"xs"}
                      w={"full"}
                      min={0.1}
                      step={0.1}
                      value={String(tableMeta.depth)}
                      onValueChange={(d) => {
                        const val = Number(d.value);
                        if (Number.isFinite(val) && val >= 0.1) {
                          updateTableMeta({ depth: val });
                        }
                      }}
                    />
                  </Field>
                </HStack>

                <HStack gap={1} w={"full"}>
                  <Field label={t["floorplan.seat_top"]()} w={"full"}>
                    <NumberInput
                      floatingLabel={true}
                      size={"xs"}
                      w={"full"}
                      min={0}
                      step={1}
                      value={String(tableMeta.seating.top)}
                      onValueChange={(d) => {
                        const val = Number(d.value);
                        if (Number.isFinite(val) && val >= 0) {
                          updateTableMeta({
                            seating: { top: Math.floor(val) },
                          });
                        }
                      }}
                    />
                  </Field>

                  <Field label={t["floorplan.seat_bottom"]()} w={"full"}>
                    <NumberInput
                      floatingLabel={true}
                      size={"xs"}
                      w={"full"}
                      min={0}
                      step={1}
                      value={String(tableMeta.seating.bottom)}
                      onValueChange={(d) => {
                        const val = Number(d.value);
                        if (Number.isFinite(val) && val >= 0) {
                          updateTableMeta({
                            seating: { bottom: Math.floor(val) },
                          });
                        }
                      }}
                    />
                  </Field>
                </HStack>

                <HStack gap={1} w={"full"}>
                  <Field label={t["floorplan.seat_right"]()} w={"full"}>
                    <NumberInput
                      floatingLabel={true}
                      size={"xs"}
                      w={"full"}
                      min={0}
                      step={1}
                      value={String(tableMeta.seating.right)}
                      onValueChange={(d) => {
                        const val = Number(d.value);
                        if (Number.isFinite(val) && val >= 0) {
                          updateTableMeta({
                            seating: { right: Math.floor(val) },
                          });
                        }
                      }}
                    />
                  </Field>

                  <Field label={t["floorplan.seat_left"]()} w={"full"}>
                    <NumberInput
                      floatingLabel={true}
                      size={"xs"}
                      w={"full"}
                      min={0}
                      step={1}
                      value={String(tableMeta.seating.left)}
                      onValueChange={(d) => {
                        const val = Number(d.value);
                        if (Number.isFinite(val) && val >= 0) {
                          updateTableMeta({
                            seating: { left: Math.floor(val) },
                          });
                        }
                      }}
                    />
                  </Field>
                </HStack>
              </VStack>
            );
          })()}

        {object.type === "chair" &&
          onMetaChange &&
          (() => {
            const chairMeta = resolveChairMeta(object.meta);
            const updateChairMeta = (patch: Partial<typeof chairMeta>) => {
              onMetaChange(object.id, {
                ...chairMeta,
                ...patch,
              });
            };

            return (
              <VStack gap={1.5} px={1}>
                {onLabelChange && (
                  <Field label={t["floorplan.label_name"]()} w={"full"}>
                    <Input
                      floatingLabel={true}
                      size={"xs"}
                      w={"full"}
                      value={object.label ?? ""}
                      onChange={(e) => onLabelChange(object.id, e.target.value)}
                    />
                  </Field>
                )}

                <Field label={t["floorplan.chair_variant_label"]()} w={"full"}>
                  <SelectInput
                    modalKey={`chair-variant-${object.id}`}
                    floatingLabel={true}
                    size={"xs"}
                    w={"full"}
                    value={chairMeta.variant}
                    options={chairVariantOptions}
                    onValueChange={(value) => {
                      if (value) {
                        const nextVariant = value as DiningChairVariant;
                        updateChairMeta({
                          variant: nextVariant,
                          width: getDefaultChairWidth(nextVariant),
                        });
                      }
                    }}
                  />
                </Field>

                <Field label={t["floorplan.dim_width"]()} w={"full"}>
                  <NumberInput
                    floatingLabel={true}
                    size={"xs"}
                    w={"full"}
                    min={0.3}
                    step={0.1}
                    value={String(chairMeta.width)}
                    onValueChange={(d) => {
                      const val = Number(d.value);
                      if (Number.isFinite(val) && val >= 0.3) {
                        updateChairMeta({ width: val });
                      }
                    }}
                  />
                </Field>
              </VStack>
            );
          })()}

        {onElevationChange && (
          <VStack p={1}>
            <Field label={t["floorplan.dim_elevation"]()} w={"full"}>
              <NumberInput
                floatingLabel={true}
                size={"sm"}
                w={"full"}
                min={0}
                step={0.1}
                value={String(elevation)}
                onValueChange={(d) => {
                  const val = Number(d.value);
                  if (Number.isFinite(val) && val >= 0) {
                    onElevationChange(object.id, val);
                  }
                }}
              />
            </Field>
          </VStack>
        )}

        {onRotationChange && (
          <VStack p={1}>
            <Field label={"Rotasi (°)"} w={"full"}>
              <NumberInput
                floatingLabel={true}
                size={"sm"}
                w={"full"}
                step={1}
                value={String(
                  Math.round((((object.rotationY ?? 0) * 180) / Math.PI) % 360),
                )}
                onValueChange={(d) => {
                  const val = Number(d.value);
                  if (Number.isFinite(val)) {
                    onRotationChange(object.id, (val * Math.PI) / 180);
                  }
                }}
              />
            </Field>
          </VStack>
        )}

        <HStack align={"center"} gap={1} p={1} zIndex={2}>
          <IconButton
            flex={1}
            aria-label={"Putar 45°"}
            layerStyle={"glassGhost"}
            size={"xs"}
            tooltip={"Putar 45°"}
            onClick={() => onRotate(object.id)}
          >
            <AppIcon icon={ArrowClockwiseIcon} />
          </IconButton>

          <IconButton
            flex={1}
            aria-label={t["floorplan.duplicate_object"]()}
            layerStyle={"glassGhost"}
            size={"xs"}
            tooltip={t["floorplan.duplicate_object"]()}
            onClick={() => onDuplicate(object.id)}
          >
            <AppIcon icon={CopyIcon} />
          </IconButton>

          <IconButton
            flex={1}
            aria-label={t["floorplan.delete_object"]()}
            layerStyle={"glassGhost"}
            size={"xs"}
            colorPalette={"red"}
            tooltip={t["floorplan.delete_object"]()}
            onClick={() => onDelete(object.id)}
          >
            <AppIcon icon={TrashIcon} />
          </IconButton>
        </HStack>
      </VScrollContainer>
    </VStack>
  );
};
