// src/design-system/components/data-display/data-view/data-view-table.tsx

import { IconButton } from "@/design-system/components/button/button/button";
import {
  DataViewTableContext,
  useDataViewTableContext,
} from "@/design-system/components/data-display/contexts/data-view-table.context";
import { useDataViewSelection } from "@/design-system/components/data-display/hooks/use-data-view-selection";
import { useDataViewSort } from "@/design-system/components/data-display/hooks/use-data-view-sort";
import type {
  DataViewTableContextValue,
  DataViewTableHeaderProps,
  DataViewTableOnSelectedItemChange,
  DataViewTableRootProps,
  DataViewTableRowProps,
  DataViewTableSortIconProps,
  FormattedListItem,
  FormattedTableColumn,
  FormattedTableHeader,
} from "@/design-system/components/data-display/data-view/data-view-table.type";
import type {
  DataViewBatchActionsGenerator,
  DataViewItemActionsGenerator,
} from "@/design-system/components/data-display/data-view/data-view.type";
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
import { CursorTooltip } from "@/design-system/components/overlay/cursor-tooltip/cursor-tooltip";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Checkbox } from "@/design-system/components/input/checkbox/checkbox";
import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid } from "@/design-system/components/layout/grid/grid";
import { Skeleton } from "@/design-system/components/feedback/skeleton/skeleton";
import { StateNoData } from "@/design-system/components/feedback/state-no-data/state.no-data";
import { StateRetry } from "@/design-system/components/feedback/state-retry/state.retry";
import { P } from "@/design-system/components/typography/p/p";
import { useThemeStore } from "@/design-system/stores/theme-store";
import { useDeviceCapability } from "@/shared/hooks/use-device-capability";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import { tintAlpha } from "@/shared/utils/style/color";
import { Box, Center } from "@chakra-ui/react";
import { IconListCheck } from "@tabler/icons-react";
import { useSearch } from "@tanstack/react-router";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  CaretDownIcon as ChevronDownIcon,
  CaretUpIcon as ChevronUpIcon,
  DotsThreeIcon as EllipsisIcon,
} from "@phosphor-icons/react";
import {
  isValidElement,
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

// ---------------------------------------------------------------------------

const DataViewTableRootInternal = <
  T extends Record<string, unknown> = Record<string, unknown>,
  N extends number = number,
>(
  props: DataViewTableRootProps<T, N> & {
    ref?: React.ForwardedRef<HTMLDivElement>;
  },
) => {
  // Props
  const {
    children,
    items,
    headers,
    batchActions = [],
    itemActions = [],
    initialSortColumnIndex,
    initialSortOrder = "asc",
    withNumbering = true,
    withStickyMenu = false,
    rowContextMenu = true,
    canBatchSelect = false,
    selectedItems: controlledSelectedItems,
    onSelectedItemChange,
    virtualized = true,
    fixedItemHeight = true,
    renderTdCell,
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
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
    },
    [ref],
  );

  useImperativeHandle(ref, () => tableContainerRef.current as HTMLDivElement);

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  const headersList = headers as unknown as FormattedTableHeader[];
  const itemsList = items as unknown as FormattedListItem[];
  const selectedItemsList = controlledSelectedItems as unknown as
    FormattedListItem[] | undefined;
  const onSelectedItemChangeHandler = onSelectedItemChange as unknown as
    DataViewTableOnSelectedItemChange | undefined;
  const itemActionsList = itemActions as unknown as
    DataViewItemActionsGenerator[] | undefined;
  const renderTdCellHandler = renderTdCell as unknown as
    | ((
        column: FormattedTableColumn,
        item: FormattedListItem,
        columnIndex: number,
      ) => React.ReactNode)
    | undefined;

  // Hooks
  const { sortConfig, toggleSort, sortedItems } = useDataViewSort({
    formattedItems: itemsList,
    initialColumnIndex: initialSortColumnIndex,
    initialDirection: initialSortOrder,
  });
  const {
    isAllItemsSelected,
    selectedItemIds,
    selectedItems,
    selectAllItems,
    clearSelectedItems,
    toggleItemSelection,
  } = useDataViewSelection(
    itemsList,
    selectedItemsList,
    onSelectedItemChangeHandler,
  );
  const [activeItemMenuId, setActiveItemMenuId] = useState<string | null>(null);
  const [activeContextMenu, setActiveContextMenu] = useState<{
    item: FormattedListItem<T>;
    point: { x: number; y: number };
  } | null>(null);
  const [rawModalHost, setModalHost] = useState<{
    item: FormattedListItem<T>;
    action: import("@/design-system/components/data-display/data-view/data-view.type").DataViewDeclarativeItemAction<T>;
    modalKey: string;
  } | null>(null);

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

  // Virtualization safety: close active menus on table scroll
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

  // Resolved Values
  const contextValue = useMemo<DataViewTableContextValue<T>>(
    () => ({
      isLoading,
      isError,
      errorTitle,
      errorDescription,
      onRetry,
      emptyState,
      rowBorderColor,
      headers: headersList,
      items: itemsList as unknown as FormattedListItem<T>[],
      page,
      pageSize,
      initialSortColumnIndex,
      initialSortOrder,
      batchActions:
        batchActions as unknown as DataViewBatchActionsGenerator<T>[],
      itemActions:
        itemActionsList as unknown as DataViewItemActionsGenerator<T>[],
      withNumbering,
      withStickyMenu,
      rowContextMenu,
      virtualized,
      fixedItemHeight,
      tableContainerRef,
      tableContainerEl,

      sortConfig,
      toggleSort: (columnIndex: number) => {
        setActiveContextMenu(null);
        toggleSort(columnIndex);
      },
      sortedItems: sortedItems as unknown as FormattedListItem<T>[],
      selectedItemIds,
      selectedItems: selectedItems as unknown as FormattedListItem<T>[],
      isAllItemsSelected,
      toggleItemSelection: toggleItemSelection as unknown as (
        item: FormattedListItem<T>,
      ) => void,
      selectAllItems,
      clearSelectedItems,
      canBatchSelect: !isEmptyArray(batchActions) || canBatchSelect,
      activeItemMenuId,
      setActiveItemMenuId,
      activeContextMenu,
      setActiveContextMenu: setActiveContextMenu as unknown as (
        context: {
          item: FormattedListItem<T>;
          point: { x: number; y: number };
        } | null,
      ) => void,
      modalHost:
        modalHost as unknown as DataViewTableContextValue<T>["modalHost"],
      setModalHost:
        setModalHost as unknown as DataViewTableContextValue<T>["setModalHost"],
      renderTdCell: renderTdCellHandler as unknown as (
        column: FormattedTableColumn,
        item: FormattedListItem<T>,
        columnIndex: number,
      ) => React.ReactNode,
    }),
    [
      isLoading,
      isError,
      errorTitle,
      errorDescription,
      onRetry,
      emptyState,
      rowBorderColor,
      headersList,
      itemsList,
      page,
      pageSize,
      initialSortColumnIndex,
      initialSortOrder,
      batchActions,
      itemActionsList,
      withNumbering,
      withStickyMenu,
      rowContextMenu,
      virtualized,
      fixedItemHeight,
      tableContainerRef,
      tableContainerEl,
      sortConfig,
      toggleSort,
      sortedItems,
      selectedItemIds,
      selectedItems,
      isAllItemsSelected,
      toggleItemSelection,
      selectAllItems,
      clearSelectedItems,
      canBatchSelect,
      activeItemMenuId,
      setActiveItemMenuId,
      activeContextMenu,
      setActiveContextMenu,
      modalHost,
      setModalHost,
      renderTdCellHandler,
    ],
  );

  const gridCols = useMemo(() => {
    const cols: string[] = [];

    if (canBatchSelect || !isEmptyArray(batchActions)) {
      cols.push("56px");
    }

    if (withNumbering) {
      cols.push("56px");
    }

    headersList.forEach(() => cols.push("auto"));

    if (!isEmptyArray(itemActionsList)) {
      const actions = itemActionsList ?? [];
      const hasSpreadAction = actions.some(
        (action) =>
          typeof action === "object" &&
          action !== null &&
          !("sticky" in action && action.sticky) &&
          (!("showInRow" in action) || action.showInRow !== false),
      );

      if (hasSpreadAction) {
        // Normal column for spread action buttons
        cols.push("max-content");
      }

      // Sticky column for sticky actions and/or menu trigger
      const stickyActionsCount = actions.filter(
        (action) =>
          typeof action === "object" &&
          action !== null &&
          "sticky" in action &&
          action.sticky,
      ).length;

      const hasStickyActions = stickyActionsCount > 0;

      if (withStickyMenu || hasStickyActions) {
        // withStickyMenu adds 40px trigger button + padding
        const triggerWidth = withStickyMenu ? 40 : 0;
        const stickyActionsWidth = stickyActionsCount * 36;
        const paddingWidth = hasStickyActions && withStickyMenu ? 24 : 16;
        const stickyColWidth = `${Math.max(56, triggerWidth + stickyActionsWidth + paddingWidth)}px`;
        cols.push(stickyColWidth);
      }
    }

    return cols.join(" ");
  }, [
    canBatchSelect,
    batchActions,
    headersList,
    itemActionsList,
    withNumbering,
    withStickyMenu,
  ]);

  return (
    <DataViewTableContext.Provider
      value={contextValue as unknown as DataViewTableContextValue}
    >
      <VStack
        className={"table-container"}
        ref={setTableContainerRef}
        overflowX={"auto"}
        overflowY={"auto"}
        flex={1}
        w={"full"}
        maxH={"full"}
        roundedTop={radii.container}
        bg={"bg.body"}
        {...restProps}
      >
        <Grid
          role={"table"}
          gridTemplateColumns={gridCols}
          w={"full"}
          minW={"max-content"}
        >
          {children}
        </Grid>
      </VStack>

      {activeContextMenu && (
        <DataViewRowContextMenu
          item={activeContextMenu.item}
          itemActions={itemActionsList}
          point={activeContextMenu.point}
          onClose={() => setActiveContextMenu(null)}
        />
      )}

      {modalHost &&
        (() => {
          const triggerElement = resolveTriggerElement(
            modalHost.action.modal,
            modalHost.item,
          );
          if (!triggerElement) return null;
          return (
            <Box key={`modal-host-${modalHost.modalKey}`} display={"contents"}>
              {triggerElement}
            </Box>
          );
        })()}

      {!isEmptyArray(batchActions) && (
        <DataViewBatchActionBar
          selectedItemIds={selectedItemIds}
          selectedItems={selectedItems as unknown as FormattedListItem<T>[]}
          clearSelectedItems={clearSelectedItems}
          batchActions={
            batchActions as unknown as DataViewBatchActionsGenerator<T>[]
          }
        />
      )}
    </DataViewTableContext.Provider>
  );
};

const DataViewTableRoot = DataViewTableRootInternal as <
  T = Record<string, unknown>,
  N extends number = number,
>(
  props: DataViewTableRootProps<T, N> & {
    ref?: React.ForwardedRef<HTMLDivElement>;
  },
) => React.ReactElement;

const DataViewTableHeader = (props: DataViewTableHeaderProps) => {
  const {
    canBatchSelect,
    batchActions,
    selectedItemIds,
    selectedItems,
    clearSelectedItems,
    isAllItemsSelected,
    selectAllItems,
    headers,
    itemActions,
    sortConfig,
    toggleSort,
    withNumbering,
    withStickyMenu,
    rowBorderColor,
  } = useDataViewTableContext();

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
          <P color={"fg.subtle"}>#</P>
        </DataViewTableCell>
      )}

      {headers.map((header, index) => (
        <DataViewTableCell
          key={index}
          justify={header.align}
          cursor={header.sortable ? "pointer" : "auto"}
          onClick={header.sortable ? () => toggleSort(index) : undefined}
          {...header?.cellProps}
        >
          {!isValidElement(header.th) && (
            <P fontSize={"sm"} fontWeight={"medium"} color={"fg.subtle"}>
              {header.th}
            </P>
          )}
          {isValidElement(header.th) && header.th}

          {header.sortable && (
            <DataViewTableSortIcon
              active={sortConfig.columnIndex === index}
              direction={sortConfig.direction}
            />
          )}
        </DataViewTableCell>
      ))}

      {!isEmptyArray(itemActions) && (
        <>
          {/* Normal column header for spread action buttons (only if present) */}
          {Boolean(
            itemActions?.some(
              (action) =>
                typeof action === "object" &&
                action !== null &&
                !("sticky" in action && action.sticky) &&
                (!("showInRow" in action) || action.showInRow !== false),
            ),
          ) && (
            <DataViewTableCell justify={"center"}>
              <P fontWeight={"semibold"} color={"fg.subtle"}></P>
            </DataViewTableCell>
          )}
          {/* Sticky column header for sticky menu & sticky actions */}
          {(() => {
            const hasStickyActions = itemActions?.some(
              (action) =>
                typeof action === "object" &&
                action !== null &&
                "sticky" in action &&
                action.sticky,
            );

            if (!withStickyMenu && !hasStickyActions) return null;

            return (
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
            );
          })()}
        </>
      )}
    </Box>
  );
};

const DataViewTableRow = memo(
  ({
    item,
    index,
    isItemSelected,
    canBatchSelect,
    withNumbering,
    itemActions = [],
    toggleItemSelection,
    measureRef,
    dataIndex,
    isLastRow = false,
    styleProps,
  }: DataViewTableRowProps) => {
    // Contexts & Stores
    const {
      page,
      pageSize,
      renderTdCell,
      activeItemMenuId,
      setActiveItemMenuId,
      activeContextMenu,
      withStickyMenu,
      rowContextMenu = true,
      setActiveContextMenu,
      rowBorderColor,
    } = useDataViewTableContext();
    const colorPalette = useThemeStore((s) => s.theme.colorPalette);

    // Hooks
    const { inputType } = useDeviceCapability();

    // Virtualization safety: cleanup activeItemMenuId when unmounted
    useEffect(() => {
      return () => {
        setActiveItemMenuId?.((prev) => (prev === item.id ? null : prev));
      };
    }, [item.id, setActiveItemMenuId]);

    // Derived Values
    const hasRowActions = !isEmptyArray(itemActions);
    const actionTooltipText =
      inputType === "dual"
        ? (t["action.row_action_tooltip_dual"]?.() ??
          "Hold atau klik kanan untuk buka aksi")
        : inputType === "touch"
          ? t["action.row_action_tooltip_touch"]()
          : (t["action.row_action_tooltip_mouse"]?.() ??
            "Klik kanan untuk buka aksi");

    // Refs
    const touchTimerRef = useRef<NodeJS.Timeout | null>(null);
    const touchStartPointRef = useRef<{ x: number; y: number } | null>(null);

    // Handlers
    const handleContextMenu = (e: React.MouseEvent) => {
      if (isEmptyArray(itemActions) || !rowContextMenu) return;
      // Allow browser native context menu inside interactive elements
      const targetEl = e.target as Element | null;
      if (
        targetEl?.closest?.(
          'input, textarea, select, [contenteditable=""], [contenteditable="true"], a[href]',
        )
      ) {
        e.stopPropagation();
        return;
      }

      e.preventDefault();
      setActiveContextMenu?.({
        item,
        point: { x: e.clientX, y: e.clientY },
      });
    };

    const handleTouchStart = (e: React.TouchEvent) => {
      if (isEmptyArray(itemActions) || !rowContextMenu) return;
      // Allow native interaction on editable/link elements
      const targetEl = e.target as Element | null;
      if (
        targetEl?.closest?.(
          'input, textarea, select, [contenteditable=""], [contenteditable="true"], a[href]',
        )
      ) {
        return;
      }

      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      touchStartPointRef.current = { x: touch.clientX, y: touch.clientY };

      if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
      touchTimerRef.current = setTimeout(() => {
        setActiveContextMenu?.({
          item,
          point: { x: touch.clientX, y: touch.clientY },
        });
      }, 500);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
      if (!touchStartPointRef.current || !touchTimerRef.current) return;
      const touch = e.touches[0];
      const deltaX = Math.abs(touch.clientX - touchStartPointRef.current.x);
      const deltaY = Math.abs(touch.clientY - touchStartPointRef.current.y);

      // Cancel long press on movement > 8px
      if (deltaX > 8 || deltaY > 8) {
        clearTimeout(touchTimerRef.current);
        touchTimerRef.current = null;
      }
    };

    const handleTouchEnd = () => {
      if (touchTimerRef.current) {
        clearTimeout(touchTimerRef.current);
        touchTimerRef.current = null;
      }
    };

    const handleTouchCancel = () => {
      if (touchTimerRef.current) {
        clearTimeout(touchTimerRef.current);
        touchTimerRef.current = null;
      }
    };

    // Cleanup touchTimer on unmount
    useEffect(() => {
      return () => {
        if (touchTimerRef.current) {
          clearTimeout(touchTimerRef.current);
          touchTimerRef.current = null;
        }
      };
    }, []);

    const isStickyMenuOpen = activeItemMenuId === item.id;
    const isMenuOpen =
      isStickyMenuOpen || activeContextMenu?.item?.id === item.id;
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

    return (
      <>
        <CursorTooltip
          content={actionTooltipText}
          disabled={!hasRowActions || !rowContextMenu}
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
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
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
                  toggleItemSelection(item);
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

            {/* Main columns */}
            {item.columns.map((col, colIndex) => (
              <HStack
                key={colIndex}
                align={"center"}
                justify={col.align}
                w={"full"}
                h={"full"}
                px={4}
                py={2}
                opacity={item.dim || col.dim ? 0.5 : 1}
                whiteSpace={"nowrap"}
                bg={cellBg}
                _groupHover={cellHoverBg ? { bg: cellHoverBg } : undefined}
                transition={"background-color 0.1s ease"}
                {...col?.cellProps}
              >
                {renderTdCell ? (
                  renderTdCell(col, item, colIndex)
                ) : typeof col.td === "string" || typeof col.td === "number" ? (
                  <P>{col.td}</P>
                ) : (
                  (col.td ?? <P>{String(col.value ?? "-")}</P>)
                )}
              </HStack>
            ))}

            {!isEmptyArray(itemActions) && (
              <>
                {/* Normal column cell for spread action buttons (only if present) */}
                {itemActions.some(
                  (action) =>
                    typeof action === "object" &&
                    action !== null &&
                    !("sticky" in action && action.sticky) &&
                    (!("showInRow" in action) || action.showInRow !== false),
                ) && (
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
                      itemActions={itemActions}
                    />
                  </HStack>
                )}

                {/* Sticky column cell for sticky menu trigger and sticky actions */}
                {(() => {
                  const hasStickyActions = itemActions.some(
                    (action) =>
                      typeof action === "object" &&
                      action !== null &&
                      "sticky" in action &&
                      action.sticky,
                  );

                  if (!withStickyMenu && !hasStickyActions) return null;

                  return (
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
                        _groupHover={
                          cellHoverBg ? { bg: cellHoverBg } : undefined
                        }
                        transition={"background-color 0.1s ease"}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <DataViewStickyActions
                          itemActions={itemActions}
                          item={item}
                        />

                        {withStickyMenu && (
                          <DataListItemActionsTrigger
                            itemActions={itemActions}
                            item={item}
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
                  );
                })()}
              </>
            )}
          </Box>
        </CursorTooltip>
      </>
    );
  },
);

const SKELETON_ROW_COUNT = 5;

const DataViewTableBody = () => {
  // Hooks
  const {
    canBatchSelect,
    sortedItems,
    itemActions,
    selectedItemIds,
    toggleItemSelection,
    withNumbering,
    virtualized = true,
    fixedItemHeight = true,
    tableContainerRef,
    tableContainerEl,
    isLoading,
    isError,
    errorTitle,
    errorDescription,
    onRetry,
    emptyState,
  } = useDataViewTableContext();

  const rowHeight = useMemo(() => parseInt("56px", 10), []);
  const rowGap = useMemo(() => 0, []);

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: sortedItems.length,
    getScrollElement: () => tableContainerEl ?? tableContainerRef.current,
    estimateSize: () => rowHeight,
    gap: rowGap,
    overscan: 10,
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

  if (isEmptyArray(sortedItems)) {
    return (
      <Box gridColumn={"1 / -1"} py={8}>
        {emptyState ?? <StateNoData />}
      </Box>
    );
  }

  // Fallback to direct rendering if virtualized is false or if virtualizer returned no items despite items existing
  if (!virtualized || (isEmptyArray(virtualItems) && sortedItems.length > 0)) {
    return (
      <>
        {sortedItems.map((item, index) => {
          const isItemSelected = selectedItemIds.includes(item.id);

          return (
            <DataViewTableRow
              key={item.id}
              item={item}
              index={index}
              isItemSelected={isItemSelected}
              canBatchSelect={canBatchSelect}
              withNumbering={Boolean(withNumbering)}
              itemActions={itemActions}
              toggleItemSelection={toggleItemSelection}
              isLastRow={index === sortedItems.length - 1}
            />
          );
        })}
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
        const item = sortedItems[virtualRow.index];
        const index = virtualRow.index;
        const isItemSelected = selectedItemIds.includes(item.id);

        return (
          <DataViewTableRow
            key={item.id}
            item={item}
            index={index}
            isItemSelected={isItemSelected}
            canBatchSelect={canBatchSelect}
            withNumbering={Boolean(withNumbering)}
            itemActions={itemActions}
            toggleItemSelection={toggleItemSelection}
            measureRef={
              fixedItemHeight ? undefined : virtualizer.measureElement
            }
            dataIndex={fixedItemHeight ? undefined : virtualRow.index}
            isLastRow={index === sortedItems.length - 1}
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

// -------------------------------------------------------------------------------------

const DataViewTableCell = (props: StackProps) => {
  return (
    <HStack
      className="table-cell"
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

const DataViewTableSortIcon = ({
  active,
  direction,
}: DataViewTableSortIconProps) => {
  // Stores
  const colorPalette = useThemeStore((s) => s.theme.colorPalette);

  // Derived Values
  const primaryFg = `${colorPalette}.fg`;
  const isAscActive = active && direction === "asc";
  const isDescActive = active && direction === "desc";

  return (
    <VStack align={"center"} gap={0}>
      <AppIcon
        icon={ChevronUpIcon}
        boxSize={"12px"}
        strokeWidth={2.5}
        color={isAscActive ? primaryFg : "an3"}
        mb={"-6px"}
      />

      <AppIcon
        icon={ChevronDownIcon}
        boxSize={"12px"}
        strokeWidth={2.5}
        color={isDescActive ? primaryFg : "an3"}
      />
    </VStack>
  );
};

// -------------------------------------------------------------------------------------

export const DataViewTable = {
  Root: DataViewTableRoot,
  Header: DataViewTableHeader,
  Body: DataViewTableBody,
};

// export const DataView = {
//   Table: DataViewTableInternal,
// };
