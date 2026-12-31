// src/design-system/components/data-display/data-view/data-view-table.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import {
  DataViewTableMetaContext,
  DataViewTableStateContext,
  useDataViewTableMetaContext,
  useDataViewTableStateContext,
} from "@/design-system/components/data-display/contexts/data-view-table.context";
import {
  DataViewBatchActionBar,
  DataViewBatchActionsTrigger,
} from "@/design-system/components/data-display/data-view/data-view-batch-actions";
import {
  DataListItemActionsTrigger,
  DataViewSpreadActions,
  DataViewStickyActions,
  resolveTriggerElement,
} from "@/design-system/components/data-display/data-view/data-view-item-actions";
import { DataViewRowContextMenu } from "@/design-system/components/data-display/data-view/data-view-row-context-menu";
import type {
  DataViewContextMenuState,
  DataViewModalHostState,
  DataViewTableHeaderProps,
  DataViewTableIndexedRow,
  DataViewTableMetaContextValue,
  DataViewTableRootProps,
  DataViewTableRowProps,
  DataViewTableSortIconProps,
  DataViewTableStateContextValue,
} from "@/design-system/components/data-display/data-view/data-view-table.type";
import type {
  DataViewBatchActionsGenerator,
  DataViewItemActionsGenerator,
} from "@/design-system/components/data-display/data-view/data-view.type";
import { useDataViewSelection } from "@/design-system/components/data-display/hooks/use-data-view-selection";
import {
  getDataViewColumnValue,
  useDataViewSort,
} from "@/design-system/components/data-display/hooks/use-data-view-sort";
import { Skeleton } from "@/design-system/components/feedback/skeleton/skeleton";
import { StateNoData } from "@/design-system/components/feedback/state-no-data/state.no-data";
import { StateRetry } from "@/design-system/components/feedback/state-retry/state.retry";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Checkbox } from "@/design-system/components/input/checkbox/checkbox";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { CursorTooltip } from "@/design-system/components/overlay/cursor-tooltip/cursor-tooltip";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { useDeviceCapability } from "@/shared/hooks/use-device-capability";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { tintAlpha } from "@/shared/utils/style/color";
import { Box, Center } from "@chakra-ui/react";
import {
  CaretDownIcon as ChevronDownIcon,
  CaretUpIcon as ChevronUpIcon,
  DotsThreeIcon as EllipsisIcon,
} from "@phosphor-icons/react";
import { IconListCheck } from "@tabler/icons-react";
import { useSearch } from "@tanstack/react-router";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  isValidElement,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ForwardedRef,
  type MouseEvent,
  type MutableRefObject,
  type ReactElement,
  type TouchEvent,
} from "react";

// Stable module-level fallbacks so default props never allocate new arrays per render
const EMPTY_BATCH_ACTIONS: DataViewBatchActionsGenerator<never>[] = [];
const EMPTY_ITEM_ACTIONS: DataViewItemActionsGenerator<never>[] = [];
const DEFAULT_OVERSCAN = 5;
const DEFAULT_ROW_HEIGHT = 56;
const SKELETON_ROW_COUNT = 5;

function defaultGetRowId<T>(row: T, index: number): string {
  if (row && typeof row === "object" && "id" in row) {
    const idVal = (row as { id?: unknown }).id;
    if (idVal !== undefined && idVal !== null && idVal !== "") {
      return String(idVal);
    }
  }
  return String(index);
}

// ---------------------------------------------------------------------------

const DataViewTableRootInternal = <T,>(
  props: DataViewTableRootProps<T> & {
    ref?: ForwardedRef<HTMLDivElement>;
  },
) => {
  // Props
  const {
    children,
    data,
    columns,
    getRowId,
    getRowDim,
    batchActions = EMPTY_BATCH_ACTIONS as DataViewBatchActionsGenerator<T>[],
    itemActions = EMPTY_ITEM_ACTIONS as DataViewItemActionsGenerator<T>[],
    initialSortKey,
    initialSortColumnIndex,
    initialSortOrder = "asc",
    onSortChange,
    manualSorting,
    withNumbering = true,
    withStickyMenu = false,
    rowContextMenu = true,
    canBatchSelect = false,
    selectedIds: controlledSelectedIds,
    onSelectedChange,
    virtualized = true,
    fixedItemHeight = true,
    overscan = DEFAULT_OVERSCAN,
    page,
    pageSize,
    isLoading = false,
    isError = false,
    errorTitle,
    errorDescription,
    onRetry,
    emptyState,
    rowBorderColor = "border.subtle",
    ref,
    ...restProps
  } = props;

  // Refs & Container State
  const [tableContainerEl, setTableContainerEl] =
    useState<HTMLDivElement | null>(null);
  const tableContainerRef = useRef<HTMLDivElement | null>(null);

  const setTableContainerRef = useCallback(
    (node: HTMLDivElement | null) => {
      tableContainerRef.current = node;
      setTableContainerEl(node);

      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        (ref as MutableRefObject<HTMLDivElement | null>).current = node;
      }
    },
    [ref],
  );

  useImperativeHandle(ref, () => tableContainerRef.current as HTMLDivElement);

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  // Derived Values — lightweight index wrappers (zero cell/JSX allocation)
  const indexedRows = useMemo<DataViewTableIndexedRow<T>[]>(() => {
    const idFn = getRowId ?? defaultGetRowId;
    return data.map((row, originalIndex) => ({
      id: idFn(row, originalIndex),
      row,
      originalIndex,
    }));
  }, [data, getRowId]);

  const resolvedManualSorting = manualSorting ?? Boolean(onSortChange);
  const resolvedCanBatchSelect = !isEmptyArray(batchActions) || canBatchSelect;

  // Hooks
  const { sortConfig, toggleSort, sortedRows } = useDataViewSort<T>({
    indexedRows,
    columns,
    initialSortKey,
    initialColumnIndex: initialSortColumnIndex,
    initialDirection: initialSortOrder,
    manualSorting: resolvedManualSorting,
    onSortChange,
  });

  const {
    selectedIdSet,
    selectedItemIds,
    selectedItems,
    isAllItemsSelected,
    selectAllItems,
    clearSelectedItems,
    toggleRowSelection,
  } = useDataViewSelection<T>({
    indexedRows,
    controlledSelectedIds,
    onSelectedChange,
  });

  // States
  const [activeItemMenuId, setActiveItemMenuId] = useState<string | null>(null);
  const [activeContextMenu, setActiveContextMenu] =
    useState<DataViewContextMenuState<T> | null>(null);
  const [rawModalHost, setModalHost] =
    useState<DataViewModalHostState<T> | null>(null);

  const activeOverlayKey = useSearch({
    strict: false,
    select: (s) => {
      const state = s as Record<string, unknown> | undefined;
      return (state?.overlay ?? state?.activeModalKey) as string | undefined;
    },
  });

  // modalHost is derived directly during render: active only while overlay matches modalKey
  const modalHost =
    rawModalHost && activeOverlayKey === rawModalHost.modalKey
      ? rawModalHost
      : null;

  // Effects — close active menus on table scroll
  useEffect(() => {
    if (!activeItemMenuId && !activeContextMenu) return;
    const container = tableContainerEl ?? tableContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      if (activeItemMenuId) setActiveItemMenuId(null);
      if (activeContextMenu) setActiveContextMenu(null);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [activeItemMenuId, activeContextMenu, tableContainerEl]);

  // Handlers
  const handleToggleSort = useCallback(
    (columnKey: string) => {
      setActiveContextMenu(null);
      toggleSort(columnKey);
    },
    [toggleSort],
  );

  // Split Contexts — keep Meta isolated from Selection/Menu state so Row memo holds
  const metaContextValue = useMemo<DataViewTableMetaContextValue<T>>(
    () => ({
      columns,
      sortedRows,
      getRowDim,
      page,
      pageSize,
      sortConfig,
      toggleSort: handleToggleSort,
      batchActions,
      itemActions,
      withNumbering,
      withStickyMenu,
      rowContextMenu,
      virtualized,
      fixedItemHeight,
      overscan,
      canBatchSelect: resolvedCanBatchSelect,
      isLoading,
      isError,
      errorTitle,
      errorDescription,
      onRetry,
      emptyState,
      rowBorderColor,
      tableContainerRef,
      tableContainerEl,
      toggleRowSelection,
      selectAllItems,
      clearSelectedItems,
      setActiveItemMenuId,
      setActiveContextMenu,
      setModalHost,
    }),
    [
      columns,
      sortedRows,
      getRowDim,
      page,
      pageSize,
      sortConfig,
      handleToggleSort,
      batchActions,
      itemActions,
      withNumbering,
      withStickyMenu,
      rowContextMenu,
      virtualized,
      fixedItemHeight,
      overscan,
      resolvedCanBatchSelect,
      isLoading,
      isError,
      errorTitle,
      errorDescription,
      onRetry,
      emptyState,
      rowBorderColor,
      tableContainerEl,
      toggleRowSelection,
      selectAllItems,
      clearSelectedItems,
    ],
  );

  const stateContextValue = useMemo<DataViewTableStateContextValue<T>>(
    () => ({
      selectedIdSet,
      selectedItemIds,
      selectedItems,
      isAllItemsSelected,
      activeItemMenuId,
      activeContextMenuId: activeContextMenu?.rowId ?? null,
    }),
    [
      selectedIdSet,
      selectedItemIds,
      selectedItems,
      isAllItemsSelected,
      activeItemMenuId,
      activeContextMenu,
    ],
  );

  const gridCols = useMemo(() => {
    const cols: string[] = [];

    if (resolvedCanBatchSelect) {
      cols.push("56px");
    }

    if (withNumbering) {
      cols.push("56px");
    }

    for (const col of columns) {
      cols.push(col.width ?? "auto");
    }

    if (!isEmptyArray(itemActions)) {
      const hasSpreadAction = itemActions.some(
        (action) =>
          typeof action === "object" &&
          action !== null &&
          !("sticky" in action && action.sticky) &&
          (!("showInRow" in action) || action.showInRow !== false),
      );

      if (hasSpreadAction) {
        cols.push("max-content");
      }

      const stickyActionsCount = itemActions.filter(
        (action) =>
          typeof action === "object" &&
          action !== null &&
          "sticky" in action &&
          action.sticky,
      ).length;

      const hasStickyActions = stickyActionsCount > 0;

      if (withStickyMenu || hasStickyActions) {
        const triggerWidth = withStickyMenu ? 40 : 0;
        const stickyActionsWidth = stickyActionsCount * 36;
        const paddingWidth = hasStickyActions && withStickyMenu ? 24 : 16;
        cols.push(
          `${Math.max(56, triggerWidth + stickyActionsWidth + paddingWidth)}px`,
        );
      }
    }

    return cols.join(" ");
  }, [
    resolvedCanBatchSelect,
    withNumbering,
    columns,
    itemActions,
    withStickyMenu,
  ]);

  const isTableEmpty = !isLoading && !isError && isEmptyArray(sortedRows);
  const showNonTableState = !isLoading && (isError || isTableEmpty);

  return (
    <DataViewTableMetaContext.Provider
      value={metaContextValue as unknown as DataViewTableMetaContextValue}
    >
      <DataViewTableStateContext.Provider
        value={stateContextValue as unknown as DataViewTableStateContextValue}
      >
        <VStack
          className={"table-container"}
          ref={setTableContainerRef}
          pos={"relative"}
          zIndex={1}
          overflowX={"auto"}
          overflowY={"auto"}
          flex={1}
          w={"full"}
          maxH={"full"}
          rounded={showNonTableState ? radii.container : undefined}
          roundedTop={showNonTableState ? undefined : radii.container}
          bg={"bg.body"}
          {...restProps}
        >
          {isError && (
            <Center flex={1} w={"full"} py={8} px={4}>
              <StateRetry
                title={errorTitle}
                description={errorDescription}
                onRetry={onRetry}
              />
            </Center>
          )}

          {isTableEmpty && (
            <Center flex={1} w={"full"} py={8} px={4}>
              {emptyState ?? <StateNoData />}
            </Center>
          )}

          {!showNonTableState && (
            <Grid
              role={"table"}
              gridTemplateColumns={gridCols}
              w={"full"}
              minW={"max-content"}
            >
              {children}
            </Grid>
          )}
        </VStack>

        {activeContextMenu && (
          <DataViewRowContextMenu
            item={activeContextMenu.item}
            rowId={activeContextMenu.rowId}
            itemActions={itemActions}
            point={activeContextMenu.point}
            onClose={() => setActiveContextMenu(null)}
          />
        )}

        {modalHost &&
          (() => {
            const triggerElement = resolveTriggerElement(
              modalHost.action.modal,
              modalHost.item,
              modalHost.rowId,
            );
            if (!triggerElement) return null;
            return (
              <Box
                key={`modal-host-${modalHost.modalKey}`}
                display={"contents"}
              >
                {triggerElement}
              </Box>
            );
          })()}

        {!isEmptyArray(batchActions) && (
          <DataViewBatchActionBar
            selectedItemIds={selectedItemIds}
            selectedItems={selectedItems}
            clearSelectedItems={clearSelectedItems}
            batchActions={batchActions}
          />
        )}
      </DataViewTableStateContext.Provider>
    </DataViewTableMetaContext.Provider>
  );
};

const DataViewTableRoot = DataViewTableRootInternal as <T>(
  props: DataViewTableRootProps<T> & {
    ref?: ForwardedRef<HTMLDivElement>;
  },
) => ReactElement;

// ---------------------------------------------------------------------------

const DataViewTableHeader = (props: DataViewTableHeaderProps) => {
  // Contexts
  const {
    canBatchSelect,
    batchActions,
    clearSelectedItems,
    selectAllItems,
    columns,
    itemActions,
    sortConfig,
    toggleSort,
    withNumbering,
    withStickyMenu,
    rowBorderColor,
  } = useDataViewTableMetaContext();

  const { selectedItemIds, selectedItems, isAllItemsSelected } =
    useDataViewTableStateContext();

  // Derived Values
  const hasSpreadAction = itemActions.some(
    (action) =>
      typeof action === "object" &&
      action !== null &&
      !("sticky" in action && action.sticky) &&
      (!("showInRow" in action) || action.showInRow !== false),
  );
  const hasStickyActions = itemActions.some(
    (action) =>
      typeof action === "object" &&
      action !== null &&
      "sticky" in action &&
      action.sticky,
  );
  const showStickyColumn =
    !isEmptyArray(itemActions) && (withStickyMenu || hasStickyActions);

  return (
    <Box
      role={"row"}
      display={"grid"}
      gridTemplateColumns={"subgrid"}
      gridColumn={"1 / -1"}
      minW={"full"}
      h={"56px"}
      pos={"sticky"}
      top={0}
      left={0}
      zIndex={10}
      bg={"bg.body"}
      borderBottom={"1px solid"}
      borderColor={rowBorderColor}
      {...props}
    >
      {canBatchSelect && (
        <DataViewTableCell pos={"sticky"} left={0} zIndex={11}>
          <DataViewBatchActionsTrigger
            batchActions={batchActions}
            selectedItemIds={selectedItemIds}
            selectedItems={selectedItems}
            clearSelectedItems={clearSelectedItems}
            isAllItemsSelected={isAllItemsSelected}
            selectAllItems={selectAllItems}
            triggerActionBarMode={true}
          >
            <IconButton
              variant={"plain"}
              color={"fg.muted"}
              _hover={{ color: "fg" }}
              size={"xs"}
            >
              <AppIcon icon={IconListCheck} />
            </IconButton>
          </DataViewBatchActionsTrigger>
        </DataViewTableCell>
      )}

      {withNumbering && (
        <DataViewTableCell>
          <P color={"fg.subtle"}>{"#"}</P>
        </DataViewTableCell>
      )}

      {columns.map((col) => (
        <DataViewTableCell
          key={col.key}
          justify={col.align ?? "start"}
          cursor={col.sortable ? "pointer" : "auto"}
          onClick={col.sortable ? () => toggleSort(col.key) : undefined}
          {...col.headerCellProps}
        >
          {!isValidElement(col.th) && (
            <P fontSize={"sm"} fontWeight={"medium"} color={"fg.subtle"}>
              {col.th}
            </P>
          )}
          {isValidElement(col.th) && col.th}

          {col.sortable && (
            <DataViewTableSortIcon
              active={sortConfig.columnKey === col.key}
              direction={sortConfig.direction}
            />
          )}
        </DataViewTableCell>
      ))}

      {!isEmptyArray(itemActions) && hasSpreadAction && (
        <DataViewTableCell justify={"center"} />
      )}

      {showStickyColumn && (
        <DataViewTableCell
          pos={"sticky"}
          top={0}
          right={0}
          zIndex={11}
          bg={"bg.body"}
          px={hasStickyActions ? undefined : 2}
          pl={hasStickyActions ? 4 : undefined}
          pr={hasStickyActions ? 2 : undefined}
        />
      )}
    </Box>
  );
};

// ---------------------------------------------------------------------------

const DataViewTableRow = memo(
  ({
    item,
    rowId,
    index,
    isItemSelected,
    isStickyMenuOpen,
    isContextMenuOpen,
    measureRef,
    dataIndex,
    isLastRow = false,
    styleProps,
  }: DataViewTableRowProps) => {
    // Contexts — reads ONLY MetaContext so sibling selection/menu changes never re-render this row
    const {
      columns,
      getRowDim,
      page,
      pageSize,
      itemActions,
      canBatchSelect,
      withNumbering,
      withStickyMenu,
      rowContextMenu,
      toggleRowSelection,
      setActiveItemMenuId,
      setActiveContextMenu,
      rowBorderColor,
    } = useDataViewTableMetaContext();

    // Stores
    const colorPalette = useThemeStore((s) => s.theme.colorPalette);

    // Hooks
    const { inputType } = useDeviceCapability();

    // Refs
    const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const touchStartPointRef = useRef<{ x: number; y: number } | null>(null);

    // Effects — virtualization cleanup
    useEffect(() => {
      return () => {
        setActiveItemMenuId((prev) => (prev === rowId ? null : prev));
        if (touchTimerRef.current) {
          clearTimeout(touchTimerRef.current);
          touchTimerRef.current = null;
        }
      };
    }, [rowId, setActiveItemMenuId]);

    // Derived Values
    const hasRowActions = !isEmptyArray(itemActions);
    const isRowDim = getRowDim ? getRowDim(item, index) : false;
    const isMenuOpen = isStickyMenuOpen || isContextMenuOpen;
    const hasSpreadAction =
      hasRowActions &&
      itemActions.some(
        (action) =>
          typeof action === "object" &&
          action !== null &&
          !("sticky" in action && action.sticky) &&
          (!("showInRow" in action) || action.showInRow !== false),
      );
    const hasStickyActions =
      hasRowActions &&
      itemActions.some(
        (action) =>
          typeof action === "object" &&
          action !== null &&
          "sticky" in action &&
          action.sticky,
      );
    const showStickyColumn =
      hasRowActions && (withStickyMenu || hasStickyActions);

    const actionTooltipText =
      inputType === "dual"
        ? (t["action.row_action_tooltip_dual"]?.() ??
          "Hold atau klik kanan untuk buka aksi")
        : inputType === "touch"
          ? t["action.row_action_tooltip_touch"]()
          : (t["action.row_action_tooltip_mouse"]?.() ??
            "Klik kanan untuk buka aksi");

    const cellBg = isItemSelected
      ? tintAlpha(`${colorPalette}.subtle`, 40)
      : isMenuOpen
        ? "bg.subtle"
        : "bg.body";

    const cellHoverBg = hasRowActions
      ? isItemSelected
        ? tintAlpha(`${colorPalette}.subtle`, 60)
        : "bg.subtle"
      : undefined;

    // Handlers
    const ignoreContextSelector =
      'input, textarea, select, [contenteditable=""], [contenteditable="true"], a[href], [role="menu"], [data-scope="menu"], [role="menuitem"], [data-scope="tooltip"]';

    const handleContextMenu = (e: MouseEvent) => {
      if (!hasRowActions || !rowContextMenu) return;
      const targetEl = e.target as Element | null;
      if (isMenuOpen || targetEl?.closest?.(ignoreContextSelector)) {
        if (targetEl?.closest?.('[role="menu"], [data-scope="menu"]')) {
          e.preventDefault();
        }
        e.stopPropagation();
        return;
      }

      e.preventDefault();
      setActiveItemMenuId(null);
      setActiveContextMenu({
        item,
        rowId,
        point: { x: e.clientX, y: e.clientY },
      });
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (!hasRowActions || !rowContextMenu) return;
      const targetEl = e.target as Element | null;
      if (isMenuOpen || targetEl?.closest?.(ignoreContextSelector)) {
        return;
      }

      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      touchStartPointRef.current = { x: touch.clientX, y: touch.clientY };

      if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
      touchTimerRef.current = setTimeout(() => {
        setActiveItemMenuId(null);
        setActiveContextMenu({
          item,
          rowId,
          point: { x: touch.clientX, y: touch.clientY },
        });
      }, 500);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!touchStartPointRef.current || !touchTimerRef.current) return;
      const touch = e.touches[0];
      const deltaX = Math.abs(touch.clientX - touchStartPointRef.current.x);
      const deltaY = Math.abs(touch.clientY - touchStartPointRef.current.y);

      if (deltaX > 8 || deltaY > 8) {
        clearTimeout(touchTimerRef.current);
        touchTimerRef.current = null;
      }
    };

    const clearTouchTimer = () => {
      if (touchTimerRef.current) {
        clearTimeout(touchTimerRef.current);
        touchTimerRef.current = null;
      }
    };

    return (
      <CursorTooltip
        content={actionTooltipText}
        disabled={!hasRowActions || !rowContextMenu || isMenuOpen}
      >
        <Box
          ref={measureRef}
          data-index={dataIndex}
          data-menu-open={isMenuOpen ? "true" : undefined}
          role={"row"}
          display={"grid"}
          gridTemplateColumns={"subgrid"}
          gridColumn={"1 / -1"}
          minW={"full"}
          minH={"56px"}
          bg={cellBg}
          borderBottom={isLastRow ? undefined : "1px solid"}
          borderColor={isLastRow ? undefined : rowBorderColor}
          transition={"background-color 0.1s ease"}
          className={"group"}
          onContextMenu={handleContextMenu}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={clearTouchTimer}
          onTouchCancel={clearTouchTimer}
          css={{
            "@media (hover: none)": {
              WebkitTouchCallout: "none",
              userSelect: "none",
            },
          }}
          _hover={
            hasRowActions
              ? {
                  bg: isItemSelected
                    ? tintAlpha(`${colorPalette}.subtle`, 50)
                    : "bg.subtle",
                }
              : undefined
          }
          {...styleProps}
        >
          {canBatchSelect && (
            <Center
              pos={"sticky"}
              left={0}
              bg={"bg.body"}
              cursor={"pointer"}
              onClick={(e) => {
                e.stopPropagation();
                toggleRowSelection(item, rowId);
              }}
            >
              <Center
                w={"full"}
                h={"full"}
                px={2}
                bg={cellBg}
                _groupHover={cellHoverBg ? { bg: cellHoverBg } : undefined}
                transition={"background-color 0.1s ease"}
              >
                <Checkbox
                  size={"sm"}
                  checked={isItemSelected}
                  variant={"subtle"}
                />
              </Center>
            </Center>
          )}

          {withNumbering && (
            <DataViewTableCell
              bg={cellBg}
              _groupHover={cellHoverBg ? { bg: cellHoverBg } : undefined}
              transition={"background-color 0.1s ease"}
            >
              <P>
                {page && pageSize
                  ? index + 1 + (page - 1) * pageSize
                  : index + 1}
              </P>
            </DataViewTableCell>
          )}

          {/* Main columns — lazy rendered strictly for visible rows */}
          {columns.map((col) => {
            const isColDim =
              isRowDim ||
              (typeof col.dim === "function" ? col.dim(item, index) : col.dim);
            const rawVal = col.cell
              ? undefined
              : getDataViewColumnValue(col, item);

            return (
              <HStack
                key={col.key}
                align={"center"}
                justify={col.align ?? "start"}
                w={"full"}
                h={"full"}
                px={4}
                py={2}
                whiteSpace={"nowrap"}
                bg={cellBg}
                _groupHover={cellHoverBg ? { bg: cellHoverBg } : undefined}
                transition={"background-color 0.1s ease"}
                {...col.cellProps}
              >
                <HStack
                  align={"center"}
                  justify={col.align ?? "start"}
                  opacity={isColDim ? 0.5 : 1}
                  w={"full"}
                >
                  {col.cell && col.cell(item, index)}

                  {!col.cell && (
                    <P>
                      {typeof rawVal === "string" || typeof rawVal === "number"
                        ? rawVal
                        : rawVal === undefined || rawVal === null
                          ? "-"
                          : String(rawVal)}
                    </P>
                  )}
                </HStack>
              </HStack>
            );
          })}

          {hasSpreadAction && (
            <HStack
              justify={"end"}
              align={"center"}
              w={"full"}
              h={"full"}
              px={4}
              bg={cellBg}
              _groupHover={cellHoverBg ? { bg: cellHoverBg } : undefined}
              transition={"background-color 0.1s ease"}
              gap={1}
            >
              <DataViewSpreadActions
                item={item}
                rowId={rowId}
                itemActions={itemActions}
              />
            </HStack>
          )}

          {showStickyColumn && (
            <Center
              pos={"sticky"}
              right={0}
              zIndex={2}
              minW={hasStickyActions ? "68px" : "56px"}
              bg={"bg.body"}
            >
              <HStack
                w={"full"}
                h={"full"}
                px={hasStickyActions ? undefined : 2}
                pl={hasStickyActions ? 4 : undefined}
                pr={hasStickyActions ? 2 : undefined}
                gap={1}
                align={"center"}
                justify={hasStickyActions ? "end" : "center"}
                bg={cellBg}
                _groupHover={cellHoverBg ? { bg: cellHoverBg } : undefined}
                transition={"background-color 0.1s ease"}
                onClick={(e) => e.stopPropagation()}
              >
                <DataViewStickyActions
                  item={item}
                  rowId={rowId}
                  itemActions={itemActions}
                />

                {withStickyMenu && (
                  <DataListItemActionsTrigger
                    item={item}
                    rowId={rowId}
                    itemActions={itemActions}
                  >
                    <IconButton
                      variant={"plain"}
                      color={"fg.muted"}
                      _hover={{ color: "fg" }}
                      opacity={isStickyMenuOpen ? 1 : 0}
                      _groupHover={{ opacity: 1 }}
                      _groupActive={{ opacity: 1 }}
                      _focusVisible={{ opacity: 1 }}
                      transition={"opacity 0.15s ease"}
                    >
                      <AppIcon icon={EllipsisIcon} weight={"bold"} />
                    </IconButton>
                  </DataListItemActionsTrigger>
                )}
              </HStack>
            </Center>
          )}
        </Box>
      </CursorTooltip>
    );
  },
);

// ---------------------------------------------------------------------------

const DataViewTableBody = () => {
  // Contexts
  const {
    sortedRows,
    virtualized,
    fixedItemHeight,
    overscan,
    tableContainerRef,
    tableContainerEl,
    isLoading,
    isError,
    errorTitle,
    errorDescription,
    onRetry,
    emptyState,
  } = useDataViewTableMetaContext();

  const { selectedIdSet, activeItemMenuId, activeContextMenuId } =
    useDataViewTableStateContext();

  // Hooks
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: sortedRows.length,
    getScrollElement: () => tableContainerEl ?? tableContainerRef.current,
    estimateSize: () => DEFAULT_ROW_HEIGHT,
    gap: 0,
    overscan,
  });

  const virtualItems = virtualizer.getVirtualItems();

  // Built-in states, rendered across the full grid width
  if (isLoading) {
    return (
      <VStack gridColumn={"1 / -1"} gap={2} p={2} aria-busy={true}>
        {Array.from({ length: SKELETON_ROW_COUNT }).map((_, index) => (
          <Skeleton key={`skeleton-row-${index + 1}`} h={"40px"} />
        ))}
      </VStack>
    );
  }

  if (isError) {
    return (
      <Box gridColumn={"1 / -1"} py={8}>
        <StateRetry
          title={errorTitle}
          description={errorDescription}
          onRetry={onRetry}
        />
      </Box>
    );
  }

  if (isEmptyArray(sortedRows)) {
    return (
      <Box gridColumn={"1 / -1"} py={8}>
        {emptyState ?? <StateNoData />}
      </Box>
    );
  }

  if (!virtualized || (isEmptyArray(virtualItems) && sortedRows.length > 0)) {
    return (
      <>
        {sortedRows.map((entry, index) => (
          <DataViewTableRow
            key={entry.id}
            item={entry.row}
            rowId={entry.id}
            index={index}
            isItemSelected={selectedIdSet.has(entry.id)}
            isStickyMenuOpen={activeItemMenuId === entry.id}
            isContextMenuOpen={activeContextMenuId === entry.id}
            isLastRow={index === sortedRows.length - 1}
          />
        ))}
      </>
    );
  }

  const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0;
  const totalSize = virtualizer.getTotalSize();
  const paddingBottom =
    virtualItems.length > 0
      ? totalSize - virtualItems[virtualItems.length - 1].end
      : 0;

  return (
    <>
      {paddingTop > 0 && (
        <Box gridColumn={"1 / -1"} h={`${paddingTop}px`} aria-hidden={"true"} />
      )}

      {virtualItems.map((virtualRow) => {
        const entry = sortedRows[virtualRow.index];
        const index = virtualRow.index;

        return (
          <DataViewTableRow
            key={entry.id}
            item={entry.row}
            rowId={entry.id}
            index={index}
            isItemSelected={selectedIdSet.has(entry.id)}
            isStickyMenuOpen={activeItemMenuId === entry.id}
            isContextMenuOpen={activeContextMenuId === entry.id}
            measureRef={
              fixedItemHeight ? undefined : virtualizer.measureElement
            }
            dataIndex={fixedItemHeight ? undefined : virtualRow.index}
            isLastRow={index === sortedRows.length - 1}
          />
        );
      })}

      {paddingBottom > 0 && (
        <Box
          gridColumn={"1 / -1"}
          h={`${paddingBottom}px`}
          aria-hidden={"true"}
        />
      )}
    </>
  );
};

// ---------------------------------------------------------------------------

const DataViewTableCell = (props: StackProps) => {
  return (
    <HStack
      className={"table-cell"}
      align={"center"}
      justify={"center"}
      gap={2}
      px={4}
      py={2}
      bg={"bg.body"}
      whiteSpace={"nowrap"}
      userSelect={"none"}
      {...props}
    />
  );
};

const DataViewTableSortIcon = (props: DataViewTableSortIconProps) => {
  // Props
  const { active, direction } = props;

  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // Derived Values
  const primaryFg = `${colorPalette}.fg`;
  const isAscActive = active && direction === "asc";
  const isDescActive = active && direction === "desc";

  return (
    <VStack gap={0} lineHeight={0} ml={1}>
      <AppIcon
        icon={ChevronUpIcon}
        size={"xs"}
        weight={"bold"}
        color={isAscActive ? primaryFg : "fg.subtle/40"}
        mb={"-3px"}
      />

      <AppIcon
        icon={ChevronDownIcon}
        size={"xs"}
        weight={"bold"}
        color={isDescActive ? primaryFg : "fg.subtle/40"}
        mt={"-3px"}
      />
    </VStack>
  );
};

// ---------------------------------------------------------------------------

export const DataViewTable = {
  Root: DataViewTableRoot,
  Header: DataViewTableHeader,
  Body: DataViewTableBody,
};
