// src/design-system/components/floorplan/components/floorplan-floor-manager.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import type {
  FloorPlanData,
  FloorplanFloorManagerProps,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Input } from "@/design-system/components/input/input/input";
import { t } from "@/shared/libs/i18n";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { P } from "@/design-system/components/typography/p/p";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  PlusIcon,
  StackIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useMemo } from "react";

const FLOOR_HEIGHT = 3.0;

function normalizeFloorsAndObjects(
  orderedAscending: FloorPlanData[],
  objects: PlacedFloorplanObject[],
): { floors: FloorPlanData[]; objects: PlacedFloorplanObject[] } {
  const prevElevMap = new Map(
    orderedAscending.map((f) => [f.id, f.elevationY]),
  );
  const nextElevMap = new Map<string, number>();

  const nextFloors = orderedAscending.map((fl, idx) => {
    const level = idx + 1;
    const elevationY = Number((idx * FLOOR_HEIGHT).toFixed(2));
    nextElevMap.set(fl.id, elevationY);
    return { ...fl, level, elevationY };
  });

  const nextObjects = objects.map((obj) => {
    const oldElev = prevElevMap.get(obj.floorId) ?? 0;
    const newElev = nextElevMap.get(obj.floorId) ?? 0;
    const deltaY = newElev - oldElev;
    if (deltaY === 0) return obj;
    return { ...obj, y: Number((obj.y + deltaY).toFixed(2)) };
  });

  return { floors: nextFloors, objects: nextObjects };
}

export const FloorplanFloorManager = (props: FloorplanFloorManagerProps) => {
  // Props
  const { floors, objects, activeFloorId, onCommit } = props;

  // Hooks
  const disclosure = usePopDisclosure({ modalKey: "floorplan-floor-manager" });

  // Derived Values
  const sortedFloors = useMemo(
    () => [...floors].sort((a, b) => a.level - b.level),
    [floors],
  );

  // Handlers
  const handleAddFloor = () => {
    const nextLevel = sortedFloors.length + 1;
    const base = sortedFloors[sortedFloors.length - 1];
    const nextFloor: FloorPlanData = {
      id: `fl-${crypto.randomUUID().slice(0, 8)}`,
      level: nextLevel,
      name: `Lantai ${nextLevel}`,
      elevationY: Number(((nextLevel - 1) * FLOOR_HEIGHT).toFixed(2)),
      width: base?.width ?? 16,
      depth: base?.depth ?? 12,
      segments: [],
      stairs: [],
      zones: [],
    };
    const { floors: nextFloors, objects: nextObjects } =
      normalizeFloorsAndObjects([...sortedFloors, nextFloor], objects);
    onCommit(nextFloors, nextObjects, nextFloor.id);
  };

  const handleRename = (id: string, name: string) => {
    onCommit(
      sortedFloors.map((f) => (f.id === id ? { ...f, name } : f)),
      objects,
    );
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= sortedFloors.length) return;
    const reordered = [...sortedFloors];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    const { floors: nextFloors, objects: nextObjects } =
      normalizeFloorsAndObjects(reordered, objects);
    onCommit(nextFloors, nextObjects);
  };

  const handleDelete = (id: string) => {
    if (sortedFloors.length <= 1) return;
    const remaining = sortedFloors.filter((f) => f.id !== id);
    const { floors: nextFloors, objects: nextObjects } =
      normalizeFloorsAndObjects(
        remaining,
        objects.filter((o) => o.floorId !== id),
      );
    const nextActive = activeFloorId === id ? nextFloors[0]?.id : activeFloorId;
    onCommit(nextFloors, nextObjects, nextActive);
  };

  return (
    <>
      <IconButton
        size={"xs"}
        aria-label={t["floorplan.manage_floors"]()}
        tooltip={t["floorplan.manage_floors"]()}
        onClick={() => disclosure.open()}
      >
        <AppIcon icon={StackIcon} />
      </IconButton>

      <Modal.Root
        modalKey={disclosure.modalKey}
        opened={disclosure.isOpen}
        open={disclosure.open}
        close={disclosure.close}
        size={"md"}
      >
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>{t["floorplan.manage_floors"]()}</Modal.Title>
            <Modal.CloseButton />
          </Modal.Header>

          <Modal.Body>
            <VStack gap={2} w={"full"}>
              {[...sortedFloors].reverse().map((fl) => {
                const ascIdx = sortedFloors.findIndex((f) => f.id === fl.id);
                return (
                  <HStack key={fl.id} gap={2} align={"center"} w={"full"}>
                    <P
                      fontSize={"xs"}
                      fontWeight={"semibold"}
                      color={"fg.muted"}
                      w={"36px"}
                      flexShrink={0}
                    >
                      {`Lt.${fl.level}`}
                    </P>

                    <Input
                      size={"sm"}
                      value={fl.name}
                      onChange={(e) => handleRename(fl.id, e.target.value)}
                    />

                    <IconButton
                      size={"xs"}
                      variant={"outline"}
                      disabled={ascIdx === sortedFloors.length - 1}
                      aria-label={t["floorplan.move_floor_up"]()}
                      tooltip={t["floorplan.move_floor_up"]()}
                      onClick={() => handleMove(ascIdx, 1)}
                    >
                      <AppIcon icon={ArrowUpIcon} />
                    </IconButton>

                    <IconButton
                      size={"xs"}
                      variant={"outline"}
                      disabled={ascIdx === 0}
                      aria-label={t["floorplan.move_floor_down"]()}
                      tooltip={t["floorplan.move_floor_down"]()}
                      onClick={() => handleMove(ascIdx, -1)}
                    >
                      <AppIcon icon={ArrowDownIcon} />
                    </IconButton>

                    <IconButton
                      size={"xs"}
                      variant={"outline"}
                      colorPalette={"red"}
                      disabled={sortedFloors.length <= 1}
                      aria-label={t["floorplan.delete_floor"]()}
                      tooltip={t["floorplan.delete_floor"]()}
                      onClick={() => handleDelete(fl.id)}
                    >
                      <AppIcon icon={TrashIcon} />
                    </IconButton>
                  </HStack>
                );
              })}
            </VStack>
          </Modal.Body>

          <Modal.Footer>
            <Button w={"full"} primary={true} onClick={handleAddFloor}>
              <AppIcon icon={PlusIcon} />
              {t["floorplan.add_floor"]()}
            </Button>
          </Modal.Footer>
        </Modal.Content>
      </Modal.Root>
    </>
  );
};
