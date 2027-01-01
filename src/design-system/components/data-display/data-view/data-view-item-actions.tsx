// src/design-system/components/data-display/data-view/data-view-item-actions.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import {
  DataViewTableMetaContext,
  DataViewTableStateContext,
} from "@/design-system/components/data-display/contexts/data-view-table.context";
import type { DataViewItemActionsMenuContentProps } from "@/design-system/components/data-display/data-view/data-view-item-actions.type";
import type {
  ActionIconType,
  DataViewDeclarativeItemAction,
  DataViewItemActionsGenerator,
  DataViewItemActionsTriggerProps,
  RenderActionButtonParams,
} from "@/design-system/components/data-display/data-view/data-view.type";
import { Loader } from "@/design-system/components/feedback/loader/loader";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Menu } from "@/design-system/components/overlay/menu/menu";
import { updateClickOrigin } from "@/design-system/components/overlay/stores/dialog-animation-store";
import { Tooltip } from "@/design-system/components/overlay/tooltip/tooltip";
import { t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import type { IconWeight } from "@phosphor-icons/react";
import { useNavigate } from "@tanstack/react-router";
import {
  cloneElement,
  isValidElement,
  useContext,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from "react";

function isDeclarativeAction<T>(
  action: DataViewItemActionsGenerator<T>,
): action is DataViewDeclarativeItemAction<T> {
  return typeof action === "object" && action !== null && "label" in action;
}

export function executeItemAction<T>(
  action: DataViewDeclarativeItemAction<T>,
  item: T,
  rowId: string,
) {
  void action.onClick?.(item, rowId);
}

export function resolveLoading<T>(
  loadingProp: boolean | ((item: T, rowId: string) => boolean) | undefined,
  item: T,
  rowId: string,
): boolean {
  if (typeof loadingProp === "function") {
    return Boolean(loadingProp(item, rowId));
  }
  return Boolean(loadingProp);
}

export function resolveBoolean<T>(
  boolProp: boolean | ((item: T, rowId: string) => boolean) | undefined,
  item: T,
  rowId: string,
): boolean {
  if (typeof boolProp === "function") {
    return Boolean(boolProp(item, rowId));
  }
  return Boolean(boolProp);
}

export function resolveIcon<T>(
  iconProp: ActionIconType | ((item: T) => ActionIconType) | undefined,
  item: T,
): ActionIconType | undefined {
  if (typeof iconProp === "function") {
    return (iconProp as (item: T) => ActionIconType)(item);
  }
  return iconProp;
}

export function resolveLabel<T>(
  labelProp: string | ((item: T) => string),
  item: T,
): string {
  if (typeof labelProp === "function") {
    return labelProp(item);
  }
  return labelProp;
}

export function resolveDisabledMessage<T>(
  disabledMessageProp:
    | string
    | ((item: T, rowId: string) => string | undefined)
    | undefined
    | null,
  item: T,
  rowId: string,
): string | undefined {
  if (!disabledMessageProp) return undefined;
  if (typeof disabledMessageProp === "function") {
    return disabledMessageProp(item, rowId) ?? undefined;
  }
  return disabledMessageProp;
}

export function resolveTooltip<T>(
  tooltipProp:
    string | ((item: T) => string | undefined | null) | undefined | null,
  item: T,
  fallbackLabel: string,
): string | undefined {
  if (tooltipProp === null) return undefined;
  if (typeof tooltipProp === "function") {
    const res = tooltipProp(item);
    return res ?? fallbackLabel;
  }
  return tooltipProp ?? fallbackLabel;
}

export function resolveColorPalette<T>(
  paletteProp: string | ((item: T) => string | undefined) | undefined,
  item: T,
): string | undefined {
  if (typeof paletteProp === "function") {
    return paletteProp(item);
  }
  return paletteProp;
}

export function resolveHref<T>(
  hrefProp: DataViewDeclarativeItemAction<T>["href"],
  item: T,
  rowId: string,
): string | undefined {
  if (typeof hrefProp === "function") {
    const res = hrefProp(item, rowId);
    return res ?? undefined;
  }
  return hrefProp ?? undefined;
}

export function renderIcon(
  icon: ActionIconType | undefined,
  weight: IconWeight = "fill",
) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  return <AppIcon icon={icon as ComponentType} weight={weight} />;
}

export function resolveTriggerElement<T>(
  modalProp: DataViewDeclarativeItemAction<T>["modal"],
  item: T,
  rowId: string,
): ReactElement<{ children?: ReactNode }> | null {
  if (!modalProp) return null;

  const config =
    typeof modalProp === "function" ? modalProp(item, rowId) : modalProp;

  if (!config?.triggerComponent) return null;

  const element =
    typeof config.triggerComponent === "function"
      ? config.triggerComponent(item, rowId)
      : config.triggerComponent;

  if (isValidElement<{ children?: ReactNode }>(element)) {
    return element;
  }

  return null;
}

const renderActionButton = <T,>(
  params: RenderActionButtonParams<T>,
): ReactElement => {
  const {
    action,
    item,
    rowId,
    resolvedLabel,
    resolvedIcon,
    resolvedColorPalette,
    resolvedHref,
    iconNode,
    isDisabled,
    isLoading,
    triggerElement,
  } = params;

  // 1. Link with Icon
  if (resolvedHref && resolvedIcon) {
    return (
      <IconButton
        asChild={true}
        variant={action.variant ?? "plain"}
        color={`${resolvedColorPalette}.muted`}
        _hover={{
          color: `${resolvedColorPalette}.fg`,
        }}
        colorPalette={resolvedColorPalette}
        disabled={isDisabled}
        loading={isLoading}
        aria-label={resolvedLabel}
      >
        <a
          href={resolvedHref}
          target={action.target ?? "_blank"}
          rel={action.rel ?? "noopener noreferrer"}
          onClick={(e) => {
            if (isDisabled) {
              e.preventDefault();
              return;
            }
            void action.onClick?.(item, rowId);
          }}
        >
          {iconNode}
        </a>
      </IconButton>
    );
  }

  // 2. Link with Text Button
  if (resolvedHref) {
    return (
      <Button
        asChild={true}
        variant={action.variant ?? "outline"}
        colorPalette={resolvedColorPalette}
        disabled={isDisabled}
        loading={isLoading}
      >
        <a
          href={resolvedHref}
          target={action.target ?? "_blank"}
          rel={action.rel ?? "noopener noreferrer"}
          onClick={(e) => {
            if (isDisabled) {
              e.preventDefault();
              return;
            }
            void action.onClick?.(item, rowId);
          }}
        >
          {resolvedLabel}
        </a>
      </Button>
    );
  }

  // 3. Regular Icon Button
  if (resolvedIcon) {
    return (
      <IconButton
        variant={action.variant ?? "ghost"}
        color={
          action.colorPalette ? `${action.colorPalette}.fg/80` : "fg.muted"
        }
        _hover={{
          color: action.colorPalette ? `${action.colorPalette}.fg` : "fg",
        }}
        colorPalette={resolvedColorPalette}
        disabled={isDisabled}
        loading={isLoading}
        aria-label={resolvedLabel}
        onClick={
          triggerElement
            ? undefined
            : () => executeItemAction(action, item, rowId)
        }
      >
        {iconNode}
      </IconButton>
    );
  }

  // 4. Regular Text Button
  return (
    <Button
      variant={action.variant ?? "outline"}
      colorPalette={resolvedColorPalette}
      disabled={isDisabled}
      loading={isLoading}
      onClick={
        triggerElement
          ? undefined
          : () => executeItemAction(action, item, rowId)
      }
    >
      {resolvedLabel}
    </Button>
  );
};

export const DataViewSpreadActions = <T,>(props: {
  item: T;
  rowId: string;
  itemActions?: DataViewItemActionsGenerator<T>[];
}) => {
  const { item, rowId, itemActions = [] } = props;

  const declarativeActions = itemActions.filter(isDeclarativeAction);
  const visibleRowActions = declarativeActions.filter((action) => {
    if (action.sticky) return false;
    if (action.showInRow === false) return false;
    if (resolveBoolean(action.hidden, item, rowId)) return false;
    return true;
  });

  if (isEmptyArray(visibleRowActions)) return null;

  return (
    <HStack
      gap={1}
      align={"center"}
      justify={"start"}
      wrap={"nowrap"}
      flexShrink={0}
      w={"full"}
      onClick={(e) => e.stopPropagation()}
    >
      {visibleRowActions.map((action, index) => {
        const key = action.key ?? `spread-action-${index}`;
        const isLoading = resolveLoading(action.loading, item, rowId);
        const isDisabled =
          isLoading || resolveBoolean(action.disabled, item, rowId);
        const disabledMessage = resolveDisabledMessage(
          action.disabledMessage,
          item,
          rowId,
        );
        const resolvedLabel = resolveLabel(action.label, item);
        const resolvedIcon = resolveIcon(action.icon, item);
        const resolvedColorPalette = resolveColorPalette(
          action.colorPalette,
          item,
        );
        const resolvedHref = resolveHref(action.href, item, rowId);
        const iconNode = renderIcon(resolvedIcon, action.iconWeight);
        const triggerElement = resolveTriggerElement(action.modal, item, rowId);

        const baseTooltip = resolveTooltip(action.tooltip, item, resolvedLabel);
        const resolvedTooltip =
          isDisabled && disabledMessage ? disabledMessage : baseTooltip;

        const rawButton = renderActionButton({
          action,
          item,
          rowId,
          resolvedLabel,
          resolvedIcon,
          resolvedColorPalette,
          resolvedHref,
          iconNode,
          isDisabled,
          isLoading,
          triggerElement,
        });

        const buttonWithTooltip = resolvedTooltip ? (
          <Tooltip content={resolvedTooltip}>{rawButton}</Tooltip>
        ) : (
          rawButton
        );

        if (triggerElement) {
          return cloneElement(
            triggerElement,
            { key: `trigger-${key}` },
            buttonWithTooltip,
          );
        }

        return <span key={key}>{buttonWithTooltip}</span>;
      })}
    </HStack>
  );
};

export const DataViewStickyActions = <T,>(props: {
  item: T;
  rowId: string;
  itemActions?: DataViewItemActionsGenerator<T>[];
}) => {
  const { item, rowId, itemActions = [] } = props;

  const declarativeActions = itemActions.filter(isDeclarativeAction);
  const stickyActions = declarativeActions.filter((action) => {
    if (!action.sticky) return false;
    if (resolveBoolean(action.hidden, item, rowId)) return false;
    return true;
  });

  if (isEmptyArray(stickyActions)) return null;

  return (
    <HStack
      gap={1}
      align={"center"}
      justify={"end"}
      wrap={"nowrap"}
      flexShrink={0}
      onClick={(e) => e.stopPropagation()}
    >
      {stickyActions.map((action, index) => {
        const key = action.key ?? `sticky-action-${index}`;
        const isLoading = resolveLoading(action.loading, item, rowId);
        const isDisabled =
          isLoading || resolveBoolean(action.disabled, item, rowId);
        const disabledMessage = resolveDisabledMessage(
          action.disabledMessage,
          item,
          rowId,
        );
        const resolvedLabel = resolveLabel(action.label, item);
        const baseTooltip = resolveTooltip(action.tooltip, item, resolvedLabel);
        const resolvedTooltip =
          isDisabled && disabledMessage ? disabledMessage : baseTooltip;
        const resolvedIcon = resolveIcon(action.icon, item);
        const resolvedColorPalette = resolveColorPalette(
          action.colorPalette,
          item,
        );
        const resolvedHref = resolveHref(action.href, item, rowId);
        const iconNode = renderIcon(resolvedIcon, action.iconWeight);
        const triggerElement = resolveTriggerElement(action.modal, item, rowId);

        const rawButton = renderActionButton({
          action,
          item,
          rowId,
          resolvedLabel,
          resolvedIcon,
          resolvedColorPalette,
          resolvedHref,
          iconNode,
          isDisabled,
          isLoading,
          triggerElement,
        });

        const buttonWithTooltip = resolvedTooltip ? (
          <Tooltip content={resolvedTooltip}>{rawButton}</Tooltip>
        ) : (
          rawButton
        );

        if (triggerElement) {
          return cloneElement(
            triggerElement,
            { key: `trigger-${key}` },
            buttonWithTooltip,
          );
        }

        return <span key={key}>{buttonWithTooltip}</span>;
      })}
    </HStack>
  );
};

export const DataViewItemActionsMenuContent = <T,>(
  props: DataViewItemActionsMenuContentProps<T>,
) => {
  // Props
  const { item, rowId, itemActions = [], onActionClick } = props;

  // Hooks
  const navigate = useNavigate();

  // Contexts
  const metaContext = useContext(DataViewTableMetaContext);

  // Derived Values
  const visibleActions = itemActions.filter((action) => {
    if (isDeclarativeAction(action)) {
      if (action.showInMenu === false) return false;
      if (resolveBoolean(action.hidden, item, rowId)) return false;
      return true;
    }
    return true;
  });

  return (
    <Menu.Content
      minW={"160px"}
      zIndex={"dropdown"}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onTouchStart={(e) => {
        e.stopPropagation();
      }}
    >
      <VStack gap={1}>
        {isEmptyArray(visibleActions) && (
          <Menu.Item
            value={"no-action"}
            disabled={true}
            color={"fg.muted"}
            cursor={"default"}
          >
            {t["action.no_actions"]()}
          </Menu.Item>
        )}

        {!isEmptyArray(visibleActions) &&
          visibleActions.map((action, index) => {
            if (isDeclarativeAction(action)) {
              const key = action.key ?? `menu-action-${index}`;
              const isLoading = resolveLoading(action.loading, item, rowId);
              const isDisabled =
                isLoading || resolveBoolean(action.disabled, item, rowId);
              const disabledMessage = resolveDisabledMessage(
                action.disabledMessage,
                item,
                rowId,
              );
              const resolvedLabel = resolveLabel(action.label, item);
              const baseTooltip = action.tooltip
                ? resolveTooltip(action.tooltip, item, resolvedLabel)
                : resolvedLabel;
              const menuTooltipContent =
                isDisabled && disabledMessage ? disabledMessage : baseTooltip;
              const resolvedIcon = resolveIcon(action.icon, item);
              const resolvedColorPalette = resolveColorPalette(
                action.colorPalette,
                item,
              );
              const resolvedHref = resolveHref(action.href, item, rowId);
              const iconNode = renderIcon(resolvedIcon, action.iconWeight);
              const triggerElement = resolveTriggerElement(
                action.modal,
                item,
                rowId,
              );

              const menuItemContent = (
                <>
                  {isLoading && <Loader />}

                  {!isLoading && iconNode && (
                    <Box
                      as={"span"}
                      display={"inline-flex"}
                      color={action.colorPalette ? undefined : "fg.muted"}
                    >
                      {iconNode}
                    </Box>
                  )}

                  {resolvedLabel}
                </>
              );

              let rawMenuItemNode: ReactElement;

              if (resolvedHref) {
                rawMenuItemNode = (
                  <Menu.Item
                    asChild={true}
                    value={key}
                    disabled={isDisabled}
                    color={
                      resolvedColorPalette
                        ? `${resolvedColorPalette}.fg`
                        : undefined
                    }
                  >
                    <a
                      href={resolvedHref}
                      target={action.target ?? "_blank"}
                      rel={action.rel ?? "noopener noreferrer"}
                      onClick={(e) => {
                        if (isDisabled) {
                          e.preventDefault();
                          return;
                        }
                        onActionClick?.();
                        void action.onClick?.(item, rowId);
                      }}
                    >
                      {menuItemContent}
                    </a>
                  </Menu.Item>
                );
              } else {
                rawMenuItemNode = (
                  <Menu.Item
                    value={key}
                    disabled={isDisabled}
                    color={
                      resolvedColorPalette
                        ? `${resolvedColorPalette}.fg`
                        : undefined
                    }
                    onPointerDown={(e) => {
                      const triggerProps = triggerElement?.props as
                        { modalKey?: string } | undefined;
                      if (triggerProps?.modalKey) {
                        updateClickOrigin(triggerProps.modalKey, {
                          x: e.clientX,
                          y: e.clientY,
                        });
                      }
                    }}
                    onClick={
                      triggerElement
                        ? () => {
                            if (isDisabled) return;
                            onActionClick?.();
                            const triggerProps = triggerElement.props as {
                              modalKey?: string;
                            };
                            const targetKey =
                              triggerProps?.modalKey ??
                              (action.key
                                ? `${action.key}-${rowId}`
                                : undefined);
                            if (targetKey) {
                              if (metaContext?.setModalHost) {
                                metaContext.setModalHost({
                                  item: item as Record<string, unknown>,
                                  rowId,
                                  action:
                                    action as unknown as DataViewDeclarativeItemAction<
                                      Record<string, unknown>
                                    >,
                                  modalKey: targetKey,
                                });
                              }
                              void navigate({
                                to: ".",
                                resetScroll: false,
                                search: (old: Record<string, unknown>) => ({
                                  ...old,
                                  overlay: targetKey,
                                }),
                              });
                            }
                          }
                        : () => {
                            if (isDisabled) return;
                            onActionClick?.();
                            executeItemAction(action, item, rowId);
                          }
                    }
                  >
                    {menuItemContent}
                  </Menu.Item>
                );
              }

              let menuItemNode = rawMenuItemNode;
              if (menuTooltipContent) {
                menuItemNode = (
                  <Tooltip
                    content={menuTooltipContent}
                    positioning={{ placement: "right" }}
                  >
                    <Box
                      w={"full"}
                      cursor={isDisabled ? "not-allowed" : undefined}
                      pointerEvents={"auto"}
                    >
                      {rawMenuItemNode}
                    </Box>
                  </Tooltip>
                );
              }

              return <span key={key}>{menuItemNode}</span>;
            }

            const node = action(item, index, rowId);
            if (!node) return null;

            return (
              <span
                key={index}
                onClick={() => {
                  onActionClick?.();
                }}
              >
                {node}
              </span>
            );
          })}
      </VStack>
    </Menu.Content>
  );
};

export const DataListItemActionsTrigger = <T,>(
  props: DataViewItemActionsTriggerProps<T>,
) => {
  // Props
  const {
    children,
    item,
    rowId,
    itemActions = [],
    contextedTrigger = false,
    ...restProps
  } = props;

  // Contexts
  const metaContext = useContext(DataViewTableMetaContext);
  const stateContext = useContext(DataViewTableStateContext);

  const isMenuOpen = metaContext?.setActiveItemMenuId
    ? stateContext?.activeItemMenuId === rowId
    : undefined;

  const handleOpenChange = (details: { open: boolean }) => {
    if (details.open) {
      metaContext?.setActiveContextMenu?.(null);
    }
    if (metaContext?.setActiveItemMenuId) {
      metaContext.setActiveItemMenuId(details.open ? rowId : null);
    }
    restProps.onOpenChange?.(details);
  };

  const handleActionClick = () => {
    if (metaContext?.setActiveItemMenuId) {
      metaContext.setActiveItemMenuId(null);
    }
  };

  const positioning = contextedTrigger
    ? undefined
    : {
        offset: { crossAxis: 4 },
        hideWhenDetached: true,
      };

  return (
    <Menu.Root
      lazyMount={true}
      positioning={positioning}
      closeOnSelect={false}
      open={contextedTrigger ? undefined : isMenuOpen}
      onOpenChange={handleOpenChange}
      {...restProps}
    >
      {contextedTrigger && (
        <Menu.ContextTrigger aria-label={t["data_view.row_context_menu"]()}>
          {children}
        </Menu.ContextTrigger>
      )}

      {!contextedTrigger && (
        <Menu.Trigger aria-label={t["data_view.row_actions"]()}>
          {children}
        </Menu.Trigger>
      )}

      <DataViewItemActionsMenuContent
        item={item}
        rowId={rowId}
        itemActions={itemActions}
        onActionClick={handleActionClick}
      />
    </Menu.Root>
  );
};
