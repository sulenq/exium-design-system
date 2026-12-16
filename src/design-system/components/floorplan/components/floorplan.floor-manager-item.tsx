// src/design-system/components/floorplan/components/floorplan.floor-manager-item.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import type { FloorplanFloorManagerItemProps } from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Input } from "@/design-system/components/input/input/input";
import { Box } from "@/design-system/components/layout/box/box";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { t } from "@/shared/libs/i18n";
import {
  attachClosestEdge,
  extractClosestEdge,
} from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import type { Edge } from "@atlaskit/pragmatic-drag-and-drop-hitbox/dist/types/types";
import { combine } from "@atlaskit/pragmatic-drag-and-drop/combine";
import {
  draggable,
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { DotsSixVerticalIcon, TrashIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

export const FloorplanFloorManagerItem = (
  props: FloorplanFloorManagerItemProps,
) => {
  // Props
  const {
    floor,
    index,
    canDelete,
    isDragDisabled,
    onRename,
    onDelete,
    onReorder,
  } = props;

  // Refs
  const itemRef = useRef<HTMLDivElement | null>(null);
  const dragHandleRef = useRef<HTMLButtonElement | null>(null);

  // States
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [closestEdge, setClosestEdge] = useState<Edge | null>(null);

  // Effects — Pragmatic Drag and Drop
  useEffect(() => {
    const element = itemRef.current;
    const dragHandle = dragHandleRef.current;
    if (!element || !dragHandle || isDragDisabled) return;

    return combine(
      draggable({
        element,
        dragHandle,
        getInitialData: () => ({ id: floor.id, index }),
        onDragStart: () => setIsDragging(true),
        onDrop: () => setIsDragging(false),
      }),
      dropTargetForElements({
        element,
        canDrop: ({ source }) => source.data.id !== floor.id,
        getData: ({ input, element: targetElement }) => {
          const data = { id: floor.id, index };
          return attachClosestEdge(data, {
            input,
            element: targetElement,
            allowedEdges: ["top", "bottom"],
          });
        },
        onDragEnter: (args) => {
          setClosestEdge(extractClosestEdge(args.self.data));
        },
        onDrag: (args) => {
          setClosestEdge(extractClosestEdge(args.self.data));
        },
        onDragLeave: () => {
          setClosestEdge(null);
        },
        onDrop: (args) => {
          setClosestEdge(null);
          const sourceIndex = args.source.data.index as number | undefined;
          if (sourceIndex === undefined || sourceIndex === index) return;

          const edge = extractClosestEdge(args.self.data);
          let targetIndex = index;
          if (edge === "bottom" && sourceIndex < index) {
            targetIndex = index;
          } else if (edge === "bottom" && sourceIndex > index) {
            targetIndex = index + 1;
          } else if (edge === "top" && sourceIndex < index) {
            targetIndex = index - 1;
          } else if (edge === "top" && sourceIndex > index) {
            targetIndex = index;
          }

          onReorder(sourceIndex, targetIndex);
        },
      }),
    );
  }, [floor.id, index, isDragDisabled, onReorder]);

  return (
    <Box
      ref={itemRef}
      pos={"relative"}
      w={"full"}
      opacity={isDragging ? 0.4 : 1}
    >
      {closestEdge === "top" && (
        <Box
          pos={"absolute"}
          top={0}
          left={0}
          right={0}
          h={"2px"}
          bg={"colorPalette.solid"}
          rounded={"full"}
          zIndex={1}
          pointerEvents={"none"}
        />
      )}

      <HStack gap={2} align={"center"} w={"full"} py={1}>
        <IconButton
          ref={dragHandleRef}
          size={"xs"}
          variant={"ghost"}
          disabled={isDragDisabled}
          cursor={isDragDisabled ? "not-allowed" : "grab"}
          aria-label={"Reorder floor"}
        >
          <AppIcon icon={DotsSixVerticalIcon} />
        </IconButton>

        <P fontWeight={"semibold"} color={"fg.muted"} w={"36px"} flexShrink={0}>
          {`Lt.${floor.level}`}
        </P>

        <Input
          w={"full"}
          value={floor.name}
          onChange={(e) => onRename(floor.id, e.target.value)}
        />

        <IconButton
          variant={"outline"}
          disabled={!canDelete}
          aria-label={t["floorplan.delete_floor"]()}
          tooltip={t["floorplan.delete_floor"]()}
          onClick={() => onDelete(floor.id)}
        >
          <AppIcon icon={TrashIcon} />
        </IconButton>
      </HStack>

      {closestEdge === "bottom" && (
        <Box
          pos={"absolute"}
          bottom={0}
          left={0}
          right={0}
          h={"2px"}
          bg={"colorPalette.solid"}
          rounded={"full"}
          zIndex={1}
          pointerEvents={"none"}
        />
      )}
    </Box>
  );
};
