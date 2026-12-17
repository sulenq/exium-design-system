// src/design-system/components/floorplan/components/floorplan-object-toolbar.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { HeaderCloseButton } from "@/design-system/components/button/close-button/close-button";
import { OBJECT_SSOT_REGISTRY } from "@/design-system/components/floorplan/registries/floorplan.object-ssot.registry";
import type { FloorplanObjectToolbarProps } from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Field } from "@/design-system/components/input/field/field";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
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

export const FloorplanObjectToolbar = (props: FloorplanObjectToolbarProps) => {
  // Props
  const {
    object,
    template,
    floorElevationY = 0,
    onElevationChange,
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

  return (
    <VStack
      layerStyle={"glass"}
      maxW={"200px"}
      rounded={radii.container}
      pointerEvents={"auto"}
    >
      <HStack align={"center"} justify={"space-between"} gap={4} p={2}>
        <P fontSize={"xs"} fontWeight={"semibold"} lineClamp={1} pl={1}>
          {OBJECT_SSOT_REGISTRY[object.type]?.label ||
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
                layerStyle={"glassGhost"}
                size={"xs"}
                tooltip={t["floorplan.object_specs"]()}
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

      {onElevationChange && (
        <VStack p={1}>
          <Field label={t["floorplan.dim_elevation"]()} w={"full"}>
            <NumberInput
              floatingLabel={true}
              size={"xs"}
              w={"full"}
              min={0}
              max={10}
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

      <HStack align={"center"} gap={1} p={1} zIndex={2}>
        <IconButton
          flex={1}
          aria-label={t["floorplan.rotate_90"]()}
          layerStyle={"glassGhost"}
          size={"xs"}
          tooltip={t["floorplan.rotate_90"]()}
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
    </VStack>
  );
};
