// src/design-system/components/floorplan/components/floorplan-object-toolbar.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Popover } from "@/design-system/components/overlay/popover/popover";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { P } from "@/design-system/components/typography/p/p";
import type { FloorplanObjectToolbarProps } from "@/design-system/components/floorplan/types/floorplan.type";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import { CopyIcon, InfoIcon, TrashIcon, XIcon } from "@phosphor-icons/react";

export const FloorplanObjectToolbar = (props: FloorplanObjectToolbarProps) => {
  // Props
  const { object, template, onDuplicate, onDelete, onClose } = props;

  // Stores
  const { theme } = useThemeStore();

  const surfaceLabel =
    template?.mountSurface === "ceiling"
      ? t["floorplan.surface_ceiling"]()
      : template?.mountSurface === "wall"
        ? t["floorplan.surface_wall"]()
        : template?.mountSurface === "floor_or_wall"
          ? object.attachedTo
            ? t["floorplan.surface_wall"]()
            : t["floorplan.surface_floor"]()
          : t["floorplan.surface_floor"]();

  const supportedSurfaceLabel =
    template?.mountSurface === "ceiling"
      ? t["floorplan.surface_ceiling"]()
      : template?.mountSurface === "wall"
        ? t["floorplan.surface_wall"]()
        : template?.mountSurface === "floor_or_wall"
          ? t["floorplan.surface_floor_or_wall"]()
          : t["floorplan.surface_floor"]();

  return (
    <HStack
      bg={"bg.body/95"}
      backdropFilter={"blur(10px)"}
      border={"1px solid"}
      borderColor={"border.subtle"}
      rounded={theme.radii.container}
      px={3}
      py={1.5}
      gap={2}
      align={"center"}
      shadow={"md"}
    >
      <P fontSize={"xs"} fontWeight={"semibold"} lineClamp={1}>
        {object.label || template?.label || object.type}
      </P>

      <Badge variant={"subtle"} size={"sm"}>
        {surfaceLabel}
      </Badge>

      <Popover.Root positioning={{ placement: "bottom-end" }}>
        <Popover.Trigger>
          <IconButton
            size={"xs"}
            variant={"ghost"}
            aria-label={t["floorplan.object_specs"]()}
            tooltip={t["floorplan.object_specs"]()}
          >
            <AppIcon icon={InfoIcon} />
          </IconButton>
        </Popover.Trigger>

        <Popover.Content w={"220px"}>
          <Popover.Body p={3}>
            <VStack gap={2} align={"stretch"}>
              <P fontSize={"xs"} fontWeight={"semibold"}>
                {t["floorplan.object_specs"]()}
              </P>

              <HStack justify={"space-between"} gap={2}>
                <P fontSize={"xs"} color={"fg.muted"}>
                  {t["floorplan.supported_surface"]()}
                </P>
                <Badge variant={"outline"} size={"sm"}>
                  {supportedSurfaceLabel}
                </Badge>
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
          </Popover.Body>
        </Popover.Content>
      </Popover.Root>

      <IconButton
        size={"xs"}
        variant={"ghost"}
        aria-label={t["floorplan.duplicate_object"]()}
        tooltip={t["floorplan.duplicate_object"]()}
        onClick={() => onDuplicate(object.id)}
      >
        <AppIcon icon={CopyIcon} />
      </IconButton>

      <IconButton
        size={"xs"}
        variant={"ghost"}
        colorPalette={"red"}
        aria-label={t["floorplan.delete_object"]()}
        tooltip={t["floorplan.delete_object"]()}
        onClick={() => onDelete(object.id)}
      >
        <AppIcon icon={TrashIcon} />
      </IconButton>

      <IconButton
        size={"xs"}
        variant={"ghost"}
        aria-label={t["floorplan.close_selection"]()}
        onClick={onClose}
      >
        <AppIcon icon={XIcon} />
      </IconButton>
    </HStack>
  );
};
