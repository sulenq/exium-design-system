// src/design-system/components/floorplan/components/floorplan.floor-manager.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { FloorplanFloorManagerItem } from "@/design-system/components/floorplan/components/floorplan.floor-manager-item";
import type {
  FloorPlanData,
  FloorplanFloorManagerProps,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import { VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { PlusIcon, StackIcon } from "@phosphor-icons/react";
import { useCallback, useMemo, useState } from "react";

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

  // States
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Derived Values
  const sortedFloors = useMemo(
    () => [...floors].sort((a, b) => a.level - b.level),
    [floors],
  );

  const displayFloors = useMemo(
    () => [...sortedFloors].reverse(),
    [sortedFloors],
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFiltering = normalizedQuery.length > 0;

  const filteredFloors = useMemo(() => {
    if (!isFiltering) return displayFloors;
    return displayFloors.filter(
      (fl) =>
        fl.name.toLowerCase().includes(normalizedQuery) ||
        `lt.${fl.level}`.includes(normalizedQuery),
    );
  }, [displayFloors, isFiltering, normalizedQuery]);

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

  const handleRename = useCallback(
    (id: string, name: string) => {
      onCommit(
        sortedFloors.map((f) => (f.id === id ? { ...f, name } : f)),
        objects,
      );
    },
    [sortedFloors, objects, onCommit],
  );

  const handleReorder = useCallback(
    (sourceDisplayIndex: number, targetDisplayIndex: number) => {
      if (
        sourceDisplayIndex === targetDisplayIndex ||
        sourceDisplayIndex < 0 ||
        targetDisplayIndex < 0 ||
        sourceDisplayIndex >= displayFloors.length ||
        targetDisplayIndex >= displayFloors.length
      ) {
        return;
      }

      const reorderedDisplay = [...displayFloors];
      const [moved] = reorderedDisplay.splice(sourceDisplayIndex, 1);
      reorderedDisplay.splice(targetDisplayIndex, 0, moved);

      const { floors: nextFloors, objects: nextObjects } =
        normalizeFloorsAndObjects([...reorderedDisplay].reverse(), objects);
      onCommit(nextFloors, nextObjects);
    },
    [displayFloors, objects, onCommit],
  );

  const handleDelete = useCallback(
    (id: string) => {
      if (sortedFloors.length <= 1) return;
      const remaining = sortedFloors.filter((f) => f.id !== id);
      const { floors: nextFloors, objects: nextObjects } =
        normalizeFloorsAndObjects(
          remaining,
          objects.filter((o) => o.floorId !== id),
        );
      const nextActive =
        activeFloorId === id ? nextFloors[0]?.id : activeFloorId;
      onCommit(nextFloors, nextObjects, nextActive);
    },
    [sortedFloors, objects, activeFloorId, onCommit],
  );

  return (
    <Modal.Root
      modalKey={disclosure.modalKey}
      opened={disclosure.isOpen}
      open={disclosure.open}
      close={disclosure.close}
      size={"md"}
    >
      <Modal.Trigger>
        <IconButton
          size={"xs"}
          aria-label={t["floorplan.manage_floors"]()}
          tooltip={t["floorplan.manage_floors"]()}
          onClick={() => disclosure.open()}
        >
          <AppIcon icon={StackIcon} />
        </IconButton>
      </Modal.Trigger>

      <Modal.Content>
        <Modal.Header>
          <Modal.Title>{t["floorplan.manage_floors"]()}</Modal.Title>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body pt={0}>
          <VStack gap={3} w={"full"}>
            <SearchInput
              w={"full"}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={"Cari lantai..."}
            />

            {isEmptyArray(filteredFloors) && (
              <P fontSize={"sm"} color={"fg.muted"} textAlign={"center"} py={4}>
                {"Lantai tidak ditemukan"}
              </P>
            )}

            {!isEmptyArray(filteredFloors) && (
              <VStack gap={1} w={"full"}>
                {filteredFloors.map((fl, idx) => (
                  <FloorplanFloorManagerItem
                    key={fl.id}
                    floor={fl}
                    index={idx}
                    canDelete={sortedFloors.length > 1}
                    isDragDisabled={isFiltering}
                    onRename={handleRename}
                    onDelete={handleDelete}
                    onReorder={handleReorder}
                  />
                ))}
              </VStack>
            )}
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
  );
};
