// src/design-system/components/floorplan/components/floorplan-3d-structure-toolbar.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import type { Floorplan3DStructureToolbarProps } from "@/design-system/components/floorplan/types/floorplan.type";
import {
  getStairDimensions,
  resizeLStair,
  resizeStraightStair,
  rotateStair90,
} from "@/design-system/components/floorplan/utils/floorplan-stair-3d.utils";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { NumberInput } from "@/design-system/components/input/number-input/number-input";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { ArrowClockwiseIcon, TrashIcon, XIcon } from "@phosphor-icons/react";

export const Floorplan3DStructureToolbar = (
  props: Floorplan3DStructureToolbarProps,
) => {
  // Props
  const {
    selectedStair,
    onUpdateStair,
    onDeleteStair,
    onCloseStairSelection,
  } = props;

  // Stores
  const { theme } = useThemeStore();

  // Derived Values
  const dims = selectedStair ? getStairDimensions(selectedStair) : null;
  const stairShapeSelected = selectedStair?.shape ?? "straight";

  if (!selectedStair || !dims) return null;

  return (
    <HStack
      gap={2}
      p={1.5}
      bg={"bg.panel/90"}
      backdropFilter={"blur(10px)"}
      border={"1px solid"}
      borderColor={"border.subtle"}
      rounded={theme.radii.component}
      shadow={"sm"}
      align={"center"}
      wrap={"wrap"}
      pointerEvents={"auto"}
    >
          <P fontSize={"xs"} fontWeight={"semibold"}>
            {"Tangga"}
          </P>

          <IconButton
            size={"xs"}
            variant={"outline"}
            aria-label={"Putar 90°"}
            tooltip={"Putar 90°"}
            onClick={() => onUpdateStair(rotateStair90(selectedStair))}
          >
            <AppIcon icon={ArrowClockwiseIcon} />
          </IconButton>

          {stairShapeSelected === "straight" && (
            <HStack gap={1} align={"center"}>
              <P fontSize={"xs"} color={"fg.muted"}>
                {"Panjang"}
              </P>
              <NumberInput
                size={"xs"}
                w={"68px"}
                min={1}
                max={20}
                step={0.5}
                value={String(dims.length)}
                onValueChange={(d) => {
                  const val = Number(d.value);
                  if (Number.isFinite(val) && val >= 1) {
                    onUpdateStair(resizeStraightStair(selectedStair, val));
                  }
                }}
              />
            </HStack>
          )}

          {stairShapeSelected === "l-shape" && (
            <HStack gap={1.5} align={"center"}>
              <P fontSize={"xs"} color={"fg.muted"}>
                {"X"}
              </P>
              <NumberInput
                size={"xs"}
                w={"64px"}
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
                {"Y"}
              </P>
              <NumberInput
                size={"xs"}
                w={"64px"}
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
            variant={"outline"}
            colorPalette={"red"}
            aria-label={"Hapus tangga"}
            tooltip={"Hapus tangga"}
            onClick={() => onDeleteStair(selectedStair.id)}
          >
            <AppIcon icon={TrashIcon} />
          </IconButton>

          <IconButton
            size={"xs"}
            variant={"ghost"}
            aria-label={"Tutup"}
            tooltip={"Tutup"}
            onClick={onCloseStairSelection}
          >
            <AppIcon icon={XIcon} />
          </IconButton>
    </HStack>
  );
};

