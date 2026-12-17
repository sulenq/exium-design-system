// src/design-system/components/disclosure/hierarchy-view/hierarchy-view.tsx

"use client";

import { IconButton } from "@/design-system/components/button/button/button";
import type {
  HierarchyExpandAllTriggerProps,
  HierarchyViewProps,
  PedigreeNodeProps,
  TreeNodeData,
} from "@/design-system/components/disclosure/hierarchy-view/hierarchy-view.type";
import {
  buildTreeIndex,
  collectExpandableIds,
  getPedigreeFocusTarget,
  idsUpToDepth,
} from "@/design-system/components/disclosure/hierarchy-view/hierarchy-view.utils";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { t } from "@/shared/libs/i18n";
import {
  QuestionIcon as CircleHelpIcon,
  MinusIcon,
  PlusIcon,
} from "@phosphor-icons/react";
import {
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

const CONNECTOR_LENGTH = "24px";

export const HierarchyView = (props: HierarchyViewProps) => {
  // Props
  const { orientation = "vertical", ...restProps } = props;

  if (orientation === "horizontal") return <PedigreeTree {...restProps} />;
  return <VerticalPedigreeTree {...restProps} />;
};

export const HierarchyExpandAllTrigger = (
  props: HierarchyExpandAllTriggerProps,
) => {
  // Props
  const { data, expandedIds, onExpandedIdsChange, children } = props;

  // Derived Values
  const allIds = useMemo(() => collectExpandableIds(data), [data]);
  const isAllExpanded =
    allIds.length > 0 && allIds.every((id) => expandedIds.includes(id));

  // Handlers
  const toggle = () => {
    onExpandedIdsChange(isAllExpanded ? [] : allIds);
  };

  if (typeof children === "function") {
    return <>{children({ isAllExpanded, toggle })}</>;
  }

  return (
    <Box display={"inline-flex"} onClick={toggle}>
      {children}
    </Box>
  );
};

const NodeContent = (props: {
  node: TreeNodeData;
  renderNode?: (node: TreeNodeData) => ReactNode;
}) => {
  // Props
  const { node, renderNode } = props;

  if (renderNode) return <>{renderNode(node)}</>;

  return (
    <HStack gap={2} align={"center"} minW={0}>
      {(node.unknown || node.icon) && (
        <AppIcon
          icon={node.unknown ? CircleHelpIcon : (node.icon ?? CircleHelpIcon)}
          color={"fg.subtle"}
        />
      )}

      <VStack align={"start"} minW={0}>
        <P
          lineClamp={1}
          fontWeight={"medium"}
          color={node.unknown ? "fg.subtle" : undefined}
        >
          {node.unknown && !node.label ? t["tree_view.unknown"]() : node.label}
        </P>

        {node.description && (
          <P lineClamp={1} fontSize={"sm"} color={"fg.muted"}>
            {node.description}
          </P>
        )}
      </VStack>
    </HStack>
  );
};

const VerticalPedigreeTree = (
  props: Omit<HierarchyViewProps, "orientation">,
) => {
  const {
    data,
    label,
    defaultExpandedIds,
    expandedIds: controlledExpandedIds,
    onExpandedIdsChange,
    selectedId,
    onSelect,
    renderNode,
  } = props;

  const [internalExpanded, setInternalExpanded] = useState<Set<string>>(
    () => new Set(defaultExpandedIds ?? []),
  );
  const expanded = useMemo(
    () =>
      controlledExpandedIds !== undefined
        ? new Set(controlledExpandedIds)
        : internalExpanded,
    [controlledExpandedIds, internalExpanded],
  );

  function toggle(id: string) {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    if (controlledExpandedIds === undefined) {
      setInternalExpanded(next);
    }
    onExpandedIdsChange?.(Array.from(next));
  }

  return (
    <Box w={"full"} maxH={"full"} overflow={"auto"} py={2}>
      <HStack
        role={"tree"}
        aria-label={label}
        aria-orientation={"vertical"}
        gapX={4}
        w={"max-content"}
        minW={"full"}
        gap={0}
      >
        {data.map((node) => (
          <VerticalPedigreeNode
            key={node.id}
            node={node}
            expanded={expanded}
            selectedId={selectedId}
            renderNode={renderNode}
            onToggle={toggle}
            onSelect={onSelect}
          />
        ))}
      </HStack>
    </Box>
  );
};

const VerticalPedigreeNode = (props: {
  node: TreeNodeData;
  expanded: Set<string>;
  selectedId?: string | null;
  renderNode?: (node: TreeNodeData) => ReactNode;
  onToggle: (id: string) => void;
  onSelect?: (node: TreeNodeData) => void;
}) => {
  const { node, expanded, selectedId, renderNode, onToggle, onSelect } = props;

  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);

  const children = node.children ?? [];
  const hasChildren = children.length > 0;
  const isExpanded = hasChildren && expanded.has(node.id);
  const isSelected = selectedId === node.id;

  return (
    <VStack align={"center"} gap={0}>
      <HStack
        role={"treeitem"}
        aria-level={1}
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-selected={isSelected}
        data-unknown={node.unknown || undefined}
        align={"center"}
        gap={4}
        minW={"160px"}
        maxW={"240px"}
        px={3}
        py={2}
        rounded={radii.component}
        bg={"bg.body"}
        border={"1px solid"}
        borderStyle={node.unknown ? "dashed" : "solid"}
        borderColor={
          isSelected ? `${colorPalette}.solid` : "border.emphasized"
        }
        cursor={onSelect ? "pointer" : undefined}
        onClick={() => onSelect?.(node)}
      >
        <Box flex={1} minW={0}>
          <NodeContent node={node} renderNode={renderNode} />
        </Box>

        {hasChildren && (
          <IconButton
            size={"xs"}
            variant={"ghost"}
            aria-label={
              isExpanded ? t["tree_view.collapse"]() : t["tree_view.expand"]()
            }
            onClick={(event) => {
              event.stopPropagation();
              onToggle(node.id);
            }}
          >
            <AppIcon icon={isExpanded ? MinusIcon : PlusIcon} />
          </IconButton>
        )}
      </HStack>

      {isExpanded && (
        <>
          <Box
            h={CONNECTOR_LENGTH}
            borderLeft={"1px solid"}
            borderColor={"border.emphasized"}
            aria-hidden
          />

          <HStack align={"start"} gap={0}>
            {children.map((child, position) => (
              <VStack
                key={child.id}
                pos={"relative"}
                align={"center"}
                minW={"200px"}
                pt={CONNECTOR_LENGTH}
                _before={{
                  content: '""',
                  pos: "absolute",
                  left: "50%",
                  top: 0,
                  h: CONNECTOR_LENGTH,
                  borderLeft: "1px solid",
                  borderColor: "border.emphasized",
                }}
                _after={
                  children.length > 1
                    ? {
                        content: '""',
                        pos: "absolute",
                        top: 0,
                        left: position === 0 ? "50%" : 0,
                        right: position === children.length - 1 ? "50%" : 0,
                        borderTop: "1px solid",
                        borderColor: "border.emphasized",
                      }
                    : undefined
                }
              >
                <VerticalPedigreeNode
                  node={child}
                  expanded={expanded}
                  selectedId={selectedId}
                  renderNode={renderNode}
                  onToggle={onToggle}
                  onSelect={onSelect}
                />
              </VStack>
            ))}
          </HStack>
        </>
      )}
    </VStack>
  );
};

const PedigreeTree = (props: Omit<HierarchyViewProps, "orientation">) => {
  // Props
  const {
    data,
    label,
    expandDepth = 3,
    expandedIds: controlledExpandedIds,
    onExpandedIdsChange,
    selectedId,
    onSelect,
    renderNode,
  } = props;

  // Derived Values
  const subject = data[0];
  const index = useMemo(
    () => buildTreeIndex(subject ? [subject] : []),
    [subject],
  );

  // States
  const [internalExpanded, setInternalExpanded] = useState<Set<string>>(() =>
    idsUpToDepth(subject, expandDepth),
  );
  const expanded = useMemo(
    () =>
      controlledExpandedIds !== undefined
        ? new Set(controlledExpandedIds)
        : internalExpanded,
    [controlledExpandedIds, internalExpanded],
  );
  const [focusedId, setFocusedId] = useState<string>(subject?.id ?? "");

  // Refs
  const nodeRefs = useRef(new Map<string, HTMLElement>());

  // Handlers
  function toggle(id: string) {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    if (controlledExpandedIds === undefined) {
      setInternalExpanded(next);
    }
    onExpandedIdsChange?.(Array.from(next));
  }

  function focusNode(id: string) {
    setFocusedId(id);
    nodeRefs.current.get(id)?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Home" && subject) {
      event.preventDefault();
      focusNode(subject.id);
      return;
    }
    const target = getPedigreeFocusTarget(
      event.key,
      focusedId,
      index,
      expanded,
    );
    if (!target.focus && !target.toggle) return;
    event.preventDefault();
    if (target.toggle) toggle(target.toggle);
    if (target.focus) focusNode(target.focus);
  }

  if (!subject) return null;

  return (
    <Box w={"full"} overflowX={"auto"} py={2}>
      <Box
        role={"tree"}
        aria-label={label}
        aria-orientation={"horizontal"}
        w={"max-content"}
        onKeyDown={handleKeyDown}
      >
        <PedigreeNode
          node={subject}
          level={1}
          expanded={expanded}
          focusedId={focusedId}
          selectedId={selectedId}
          renderNode={renderNode}
          onToggle={toggle}
          onSelect={onSelect}
          onFocusNode={setFocusedId}
          registerRef={(id, element) => {
            if (element) nodeRefs.current.set(id, element);
            else nodeRefs.current.delete(id);
          }}
        />
      </Box>
    </Box>
  );
};

const PedigreeNode = (props: PedigreeNodeProps) => {
  // Props
  const {
    node,
    level,
    expanded,
    focusedId,
    selectedId,
    renderNode,
    onToggle,
    onSelect,
    onFocusNode,
    registerRef,
  } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);
  const radii = useThemeStore((s) => s.theme.radii);

  // Derived Values
  const children = node.children ?? [];
  const hasChildren = children.length > 0;
  const isExpanded = hasChildren && expanded.has(node.id);
  const isSelected = selectedId === node.id;

  return (
    <HStack align={"center"}>
      <HStack
        ref={(element: HTMLDivElement | null) => registerRef(node.id, element)}
        role={"treeitem"}
        aria-level={level}
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-selected={isSelected}
        tabIndex={focusedId === node.id ? 0 : -1}
        data-unknown={node.unknown || undefined}
        align={"center"}
        gap={4}
        minW={"160px"}
        maxW={"240px"}
        px={3}
        py={2}
        rounded={radii.component}
        bg={"bg.body"}
        border={"1px solid"}
        borderStyle={node.unknown ? "dashed" : "solid"}
        borderColor={
          isSelected ? `${colorPalette}.solid` : "border.emphasized"
        }
        cursor={onSelect ? "pointer" : undefined}
        onFocus={() => onFocusNode(node.id)}
        onClick={() => onSelect?.(node)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect?.(node);
          }
        }}
      >
        <Box flex={1} minW={0}>
          <NodeContent node={node} renderNode={renderNode} />
        </Box>

        {hasChildren && (
          <IconButton
            size={"xs"}
            variant={"ghost"}
            tabIndex={-1}
            aria-label={
              isExpanded ? t["tree_view.collapse"]() : t["tree_view.expand"]()
            }
            onClick={(event) => {
              event.stopPropagation();
              onToggle(node.id);
            }}
          >
            <AppIcon icon={isExpanded ? MinusIcon : PlusIcon} />
          </IconButton>
        )}
      </HStack>

      {isExpanded && (
        <>
          {/* Line from this node to its parents' column */}
          <Box
            w={CONNECTOR_LENGTH}
            borderTop={"1px solid"}
            borderColor={"border.emphasized"}
            aria-hidden
          />

          <VStack role={"group"} align={"start"} gap={3}>
            {children.map((child, position) => (
              <Box
                key={child.id}
                pos={"relative"}
                pl={CONNECTOR_LENGTH}
                _before={{
                  content: '""',
                  pos: "absolute",
                  left: 0,
                  top: "50%",
                  w: CONNECTOR_LENGTH,
                  borderTop: "1px solid",
                  borderColor: "border.emphasized",
                }}
                _after={
                  children.length > 1
                    ? {
                        content: '""',
                        pos: "absolute",
                        left: 0,
                        top: position === 0 ? "50%" : "-6px",
                        bottom:
                          position === children.length - 1 ? "50%" : "-6px",
                        borderLeft: "1px solid",
                        borderColor: "border.emphasized",
                      }
                    : undefined
                }
              >
                <PedigreeNode {...props} node={child} level={level + 1} />
              </Box>
            ))}
          </VStack>
        </>
      )}
    </HStack>
  );
};
