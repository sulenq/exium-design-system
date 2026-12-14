// src/design-system/components/floorplan/components/floorplan-object-toolbar.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { OBJECT_SSOT_REGISTRY } from "@/design-system/components/floorplan/registries/object-ssot.registry";
import type { FloorplanObjectToolbarProps } from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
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
  XIcon,
} from "@phosphor-icons/react";

export const FloorplanObjectToolbar = (props: FloorplanObjectToolbarProps) => {
  // Props
  const { object, template, onRotate, onDuplicate, onDelete, onClose } = props;

  // Stores
  const { theme } = useThemeStore();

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
    <HStack
      layerStyle={"glass"}
      gap={1}
      p={1}
      align={"center"}
      rounded={theme.radii.container}
    >
      <P fontSize={"xs"} fontWeight={"semibold"} lineClamp={1} mx={3}>
        {OBJECT_SSOT_REGISTRY[object.type]?.label ||
          template?.label ||
          object.label ||
          object.type}
      </P>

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
            variant={"ghost"}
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

      <IconButton
        aria-label={t["floorplan.rotate_90"]()}
        variant={"ghost"}
        layerStyle={"glassGhost"}
        size={"xs"}
        tooltip={t["floorplan.rotate_90"]()}
        onClick={() => onRotate(object.id)}
      >
        <AppIcon icon={ArrowClockwiseIcon} />
      </IconButton>

      <IconButton
        aria-label={t["floorplan.duplicate_object"]()}
        variant={"ghost"}
        layerStyle={"glassGhost"}
        size={"xs"}
        tooltip={t["floorplan.duplicate_object"]()}
        onClick={() => onDuplicate(object.id)}
      >
        <AppIcon icon={CopyIcon} />
      </IconButton>

      <IconButton
        aria-label={t["floorplan.delete_object"]()}
        variant={"ghost"}
        layerStyle={"glassGhost"}
        size={"xs"}
        colorPalette={"red"}
        tooltip={t["floorplan.delete_object"]()}
        onClick={() => onDelete(object.id)}
      >
        <AppIcon icon={TrashIcon} />
      </IconButton>

      <IconButton
        aria-label={t["floorplan.close_selection"]()}
        variant={"ghost"}
        layerStyle={"glassGhost"}
        size={"xs"}
        onClick={onClose}
      >
        <AppIcon icon={XIcon} />
      </IconButton>
    </HStack>
  );
};
