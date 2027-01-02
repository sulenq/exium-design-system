// src/design-system/components/overlay/context-panel/context-panel.tsx

"use client";

import { BackButton } from "@/design-system/components/button/back-button/back-button";
import { HeaderCloseButton } from "@/design-system/components/button/close-button/close-button";
import { Box } from "@/design-system/components/layout/box/box";
import { HStack } from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import type {
  ContextPanelActionsValue,
  ContextPanelBodyProps,
  ContextPanelContentProps,
  ContextPanelFooterProps,
  ContextPanelHeaderProps,
  ContextPanelHookValue,
  ContextPanelOpenOptions,
  ContextPanelRegistry,
  ContextPanelRestoreEntry,
  ContextPanelRestoreOptions,
  ContextPanelRootProps,
  ContextPanelStackEntry,
  ContextPanelStateValue,
  ContextPanelTitleProps,
  ContextPanelTriggerProps,
  ContextPanelUrlParams,
} from "@/design-system/components/overlay/context-panel/context-panel.type";
import { CONTEXT_PANEL_SEARCH_PARAM_KEY } from "@/design-system/components/overlay/hooks/use-context-panel-disclosure";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";
import { P } from "@/design-system/components/typography/p/p";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import { useThemeRadii } from "@/design-system/stores/theme-store";
import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";

const ContextPanelStateContext = createContext<ContextPanelStateValue | null>(
  null,
);
const ContextPanelActionsContext =
  createContext<ContextPanelActionsValue | null>(null);

function useContextPanelState(): ContextPanelStateValue {
  const ctx = useContext(ContextPanelStateContext);
  if (!ctx) {
    throw new Error("ContextPanel parts must be used within ContextPanel.Root");
  }
  return ctx;
}

function useContextPanelActions(): ContextPanelActionsValue {
  const ctx = useContext(ContextPanelActionsContext);
  if (!ctx) {
    throw new Error("ContextPanel parts must be used within ContextPanel.Root");
  }
  return ctx;
}

export function useContextPanel(): ContextPanelHookValue {
  // Contexts
  const { isOpen, canGoBack } = useContextPanelState();
  const { open, push, restore, back, close, toggle } = useContextPanelActions();

  return {
    isOpen,
    canGoBack,
    open,
    push,
    restore,
    back,
    close,
    toggle,
  };
}

export function useOptionalContextPanel(): ContextPanelHookValue | null {
  // Contexts
  const state = useContext(ContextPanelStateContext);
  const actions = useContext(ContextPanelActionsContext);

  if (!state || !actions) return null;

  return {
    isOpen: state.isOpen,
    canGoBack: state.canGoBack,
    open: actions.open,
    push: actions.push,
    restore: actions.restore,
    back: actions.back,
    close: actions.close,
    toggle: actions.toggle,
  };
}

function buildUrlWithParams(
  urlParams?: ContextPanelUrlParams | null,
): string | undefined {
  if (typeof window === "undefined" || !urlParams) return undefined;
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(urlParams)) {
    if (value === null || value === undefined || value === "") {
      url.searchParams.delete(key);
    } else {
      url.searchParams.set(key, value);
    }
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

function hasOverlaySearchParam(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return params.has("overlay") || params.has("activeModalKey");
}

function getParentPanelKey(key: string): string | undefined {
  const lastDot = key.lastIndexOf(".");
  return lastDot > 0 ? key.substring(0, lastDot) : undefined;
}

const ContextPanelRegistryBridge = (props: {
  registry: ContextPanelRegistry;
}) => {
  // Props
  const { registry } = props;

  // Contexts
  const { restore } = useContextPanelActions();

  // Hooks
  const navigate = useNavigate();
  const activePanelKey = useSearch({
    strict: false,
    select: (s) => {
      const state = s as Record<string, unknown> | undefined;
      const key = state?.[CONTEXT_PANEL_SEARCH_PARAM_KEY];
      return typeof key === "string" && key.length > 0 ? key : undefined;
    },
  });

  // Refs
  const wasSyncedRef = useRef(false);
  const activePanelKeyRef = useRef(activePanelKey);

  useEffect(() => {
    activePanelKeyRef.current = activePanelKey;
  }, [activePanelKey]);

  // Handlers
  const updatePanelParam = useCallback(
    (nextKey: string | undefined, replace: boolean) => {
      void navigate({
        to: ".",
        replace,
        resetScroll: false,
        search: (old) => {
          const next = { ...old } as Record<string, unknown>;
          if (nextKey) {
            next[CONTEXT_PANEL_SEARCH_PARAM_KEY] = nextKey;
          } else {
            delete next[CONTEXT_PANEL_SEARCH_PARAM_KEY];
          }
          return next;
        },
      });
    },
    [navigate],
  );

  const pushSubKey = useCallback(
    (subKey: string) => {
      const currentKey = activePanelKeyRef.current;
      if (!currentKey) return;
      updatePanelParam(`${currentKey}.${subKey}`, false);
    },
    [updatePanelParam],
  );

  const replaceSibling = useCallback(
    (subKey: string) => {
      const currentKey = activePanelKeyRef.current;
      if (!currentKey) return;
      const parentKey = getParentPanelKey(currentKey);
      updatePanelParam(parentKey ? `${parentKey}.${subKey}` : subKey, true);
    },
    [updatePanelParam],
  );

  const backPanel = useCallback(() => {
    const currentKey = activePanelKeyRef.current;
    if (!currentKey) return;
    const dotIdx = currentKey.indexOf(".");
    const rootKey = dotIdx >= 0 ? currentKey.slice(0, dotIdx) : currentKey;
    const parentKey = getParentPanelKey(currentKey);
    if (!parentKey || parentKey === rootKey) {
      updatePanelParam(undefined, true);
      return;
    }
    updatePanelParam(parentKey, true);
  }, [updatePanelParam]);

  const closePanel = useCallback(() => {
    updatePanelParam(undefined, true);
  }, [updatePanelParam]);

  // Effects — keep ContextPanel stack synced with URL ?panel=<key>.<segments>
  useEffect(() => {
    if (!activePanelKey) {
      if (wasSyncedRef.current) {
        wasSyncedRef.current = false;
        restore([]);
      }
      return;
    }

    const parts = activePanelKey.split(".").filter(Boolean);
    const panelKey = parts[0];
    const segments = parts.slice(1);
    const resolver = panelKey ? registry[panelKey] : undefined;

    if (!panelKey || !resolver) {
      if (wasSyncedRef.current) {
        wasSyncedRef.current = false;
        restore([]);
      }
      return;
    }

    const resolved = resolver({
      panelKey,
      segments,
      activeKey: activePanelKey,
      push: pushSubKey,
      replaceSibling,
      back: backPanel,
      close: closePanel,
    });

    const entries: ContextPanelRestoreEntry[] = Array.isArray(resolved)
      ? resolved
      : resolved !== null && resolved !== undefined
        ? [{ key: activePanelKey, content: resolved }]
        : [];

    wasSyncedRef.current = true;
    restore(entries, { onBack: backPanel, onClose: closePanel });
  }, [
    activePanelKey,
    registry,
    restore,
    pushSubKey,
    replaceSibling,
    backPanel,
    closePanel,
  ]);

  return null;
};

const ContextPanelRoot = (props: ContextPanelRootProps) => {
  // Props
  const {
    children,
    maxW = "420px",
    variant = "push",
    closeOnEsc = true,
    syncHistory = true,
    defaultOpen = false,
    defaultContent = null,
    registry,
  } = props;

  // Hooks
  const instanceId = useId();
  const isSmallViewport = useIsSmallViewport();

  // States
  const [isOpen, setIsOpen] = useState(defaultOpen);
  // Keep last rendered entry across close animations so the panel never flashes or jumps.
  const [stack, setStack] = useState<ContextPanelStackEntry[]>(() =>
    defaultContent !== null
      ? [
          {
            id: 0,
            content: defaultContent,
            maxW: null,
            variant: null,
            urlParams: null,
          },
        ]
      : [],
  );

  // Refs
  const isOpenRef = useRef(isOpen);
  const stackRef = useRef(stack);
  const nextIdRef = useRef(1);
  const historyDepthRef = useRef(0);
  const hadOverlayParamRef = useRef(false);
  const managedUrlKeysRef = useRef<Set<string>>(new Set());
  const externalHandlersRef = useRef<ContextPanelRestoreOptions | null>(null);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    stackRef.current = stack;
  }, [stack]);

  // Handlers
  const registerUrlKeys = useCallback(
    (urlParams?: ContextPanelUrlParams | null) => {
      if (!urlParams) return;
      for (const key of Object.keys(urlParams)) {
        managedUrlKeysRef.current.add(key);
      }
    },
    [],
  );

  const clearManagedUrlParams = useCallback(() => {
    if (!syncHistory || typeof window === "undefined") return;
    if (managedUrlKeysRef.current.size === 0) return;
    const url = new URL(window.location.href);
    let changed = false;
    for (const key of managedUrlKeysRef.current) {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        changed = true;
      }
    }
    if (!changed) return;
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
  }, [syncHistory]);

  const pushHistoryEntry = useCallback(
    (depth: number, urlParams?: ContextPanelUrlParams | null) => {
      if (!syncHistory || typeof window === "undefined") return;
      registerUrlKeys(urlParams);
      const currentState =
        window.history.state && typeof window.history.state === "object"
          ? window.history.state
          : {};
      const nextUrl = buildUrlWithParams(urlParams);
      window.history.pushState(
        {
          ...currentState,
          __contextPanelId: instanceId,
          __contextPanelDepth: depth,
        },
        "",
        nextUrl,
      );
      historyDepthRef.current = depth;
    },
    [syncHistory, instanceId, registerUrlKeys],
  );

  const replaceHistoryEntry = useCallback(
    (depth: number, urlParams?: ContextPanelUrlParams | null) => {
      if (!syncHistory || typeof window === "undefined") return;
      registerUrlKeys(urlParams);
      const currentState =
        window.history.state && typeof window.history.state === "object"
          ? window.history.state
          : {};
      const nextUrl = buildUrlWithParams(urlParams);
      window.history.replaceState(
        {
          ...currentState,
          __contextPanelId: instanceId,
          __contextPanelDepth: depth,
        },
        "",
        nextUrl,
      );
      historyDepthRef.current = depth;
    },
    [syncHistory, instanceId, registerUrlKeys],
  );

  const open = useCallback(
    (nextContent: ReactNode, options?: ContextPanelOpenOptions) => {
      const entry: ContextPanelStackEntry = {
        id: nextIdRef.current++,
        content: nextContent,
        maxW: options?.maxW ?? null,
        variant: options?.variant ?? null,
        urlParams: options?.urlParams ?? null,
      };
      externalHandlersRef.current = null;
      setStack([entry]);
      const wasOpen = isOpenRef.current;
      isOpenRef.current = true;
      setIsOpen(true);
      hadOverlayParamRef.current = hasOverlaySearchParam();

      if (!wasOpen) {
        pushHistoryEntry(1, options?.urlParams);
      } else {
        // Keep history synchronized when replacing root content while already open
        replaceHistoryEntry(1, options?.urlParams);
      }
    },
    [pushHistoryEntry, replaceHistoryEntry],
  );

  const push = useCallback(
    (nextContent: ReactNode, options?: ContextPanelOpenOptions) => {
      if (!isOpenRef.current || stackRef.current.length === 0) {
        open(nextContent, options);
        return;
      }
      const currentEntry = stackRef.current[stackRef.current.length - 1];
      const entry: ContextPanelStackEntry = {
        id: nextIdRef.current++,
        content: nextContent,
        maxW: options?.maxW ?? currentEntry?.maxW ?? null,
        variant: options?.variant ?? currentEntry?.variant ?? null,
        urlParams: options?.urlParams ?? null,
      };
      const nextDepth = stackRef.current.length + 1;
      setStack((prev) => [...prev, entry]);
      pushHistoryEntry(nextDepth, options?.urlParams);
    },
    [open, pushHistoryEntry],
  );

  const restore = useCallback(
    (
      entries: ContextPanelRestoreEntry[],
      options?: ContextPanelRestoreOptions,
    ) => {
      externalHandlersRef.current = options ?? null;
      if (entries.length === 0) {
        historyDepthRef.current = 0;
        isOpenRef.current = false;
        setIsOpen(false);
        return;
      }
      const wasOpen = isOpenRef.current;
      const prevStack = stackRef.current;
      let prevMaxW: string | null = null;
      let prevVariant: ContextPanelStackEntry["variant"] = null;
      const nextStack: ContextPanelStackEntry[] = entries.map((item, idx) => {
        const resolvedMaxW = item.options?.maxW ?? prevMaxW;
        const resolvedVariant = item.options?.variant ?? prevVariant;
        prevMaxW = resolvedMaxW;
        prevVariant = resolvedVariant;
        registerUrlKeys(item.options?.urlParams);
        const existing = prevStack[idx];
        // Reuse entry ID only while the panel stays open so back navigation preserves scrollTop,
        // while reopening a closed panel always remounts and resets scrollTop to 0.
        const reuseId =
          wasOpen && item.key !== undefined && existing?.key === item.key
            ? existing.id
            : undefined;
        return {
          id: reuseId ?? nextIdRef.current++,
          key: item.key,
          content: item.content,
          maxW: resolvedMaxW,
          variant: resolvedVariant,
          urlParams: item.options?.urlParams ?? null,
        };
      });
      isOpenRef.current = true;
      setStack(nextStack);
      setIsOpen(true);
      historyDepthRef.current = 0;
      hadOverlayParamRef.current = hasOverlaySearchParam();
    },
    [registerUrlKeys],
  );

  const back = useCallback(() => {
    if (externalHandlersRef.current?.onBack) {
      externalHandlersRef.current.onBack();
      return;
    }
    if (stackRef.current.length <= 1) {
      if (
        syncHistory &&
        typeof window !== "undefined" &&
        historyDepthRef.current > 0
      ) {
        const depthToPop = historyDepthRef.current;
        historyDepthRef.current = 0;
        window.history.go(-depthToPop);
        return;
      }
      historyDepthRef.current = 0;
      clearManagedUrlParams();
      isOpenRef.current = false;
      setIsOpen(false);
      return;
    }

    if (
      syncHistory &&
      typeof window !== "undefined" &&
      historyDepthRef.current > 1
    ) {
      window.history.back();
      return;
    }

    const prevEntry = stackRef.current[stackRef.current.length - 2];
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    if (prevEntry?.urlParams && syncHistory && typeof window !== "undefined") {
      const nextUrl = buildUrlWithParams(prevEntry.urlParams);
      if (nextUrl) {
        window.history.replaceState(window.history.state, "", nextUrl);
      }
    }
  }, [syncHistory, clearManagedUrlParams]);

  const close = useCallback(() => {
    if (externalHandlersRef.current?.onClose) {
      externalHandlersRef.current.onClose();
      return;
    }
    if (
      syncHistory &&
      typeof window !== "undefined" &&
      historyDepthRef.current > 0
    ) {
      const depthToPop = historyDepthRef.current;
      historyDepthRef.current = 0;
      window.history.go(-depthToPop);
      return;
    }
    historyDepthRef.current = 0;
    clearManagedUrlParams();
    isOpenRef.current = false;
    setIsOpen(false);
  }, [syncHistory, clearManagedUrlParams]);

  const toggle = useCallback(
    (nextContent: ReactNode, options?: ContextPanelOpenOptions) => {
      if (isOpenRef.current) {
        close();
        return;
      }
      open(nextContent, options);
    },
    [open, close],
  );

  // Effects — sync browser/mobile back button with panel stack
  useEffect(() => {
    if (!syncHistory || typeof window === "undefined") return;

    const handlePopState = (event: PopStateEvent) => {
      if (externalHandlersRef.current) return;
      const currentHasOverlay = hasOverlaySearchParam();
      const prevHadOverlay = hadOverlayParamRef.current;
      hadOverlayParamRef.current = currentHasOverlay;

      if (!isOpenRef.current) return;

      // Ignore back navigations that are only closing/popping a Modal/Drawer above this panel.
      if (currentHasOverlay || prevHadOverlay) {
        return;
      }

      const state = event.state as {
        __contextPanelId?: string;
        __contextPanelDepth?: number;
      } | null;

      if (
        state?.__contextPanelId === instanceId &&
        typeof state.__contextPanelDepth === "number"
      ) {
        const targetDepth = Math.max(1, state.__contextPanelDepth);
        historyDepthRef.current = targetDepth;
        setStack((prev) =>
          prev.length > targetDepth ? prev.slice(0, targetDepth) : prev,
        );
        return;
      }

      historyDepthRef.current = 0;
      isOpenRef.current = false;
      setIsOpen(false);
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [syncHistory, instanceId]);

  // Effects — lock background scroll while acting as a full-screen mobile sheet
  useEffect(() => {
    if (!isOpen || !isSmallViewport) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, isSmallViewport]);

  // Effects — attach Escape listener only while open
  useEffect(() => {
    if (!isOpen || !closeOnEsc) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;

      // Ignore Escape when another overlay/dialog/menu/popover is open above the panel.
      const hasOpenOverlay = document.querySelector(
        '[data-scope="dialog"][data-state="open"], [data-scope="drawer"][data-state="open"], [data-scope="menu"][data-state="open"], [data-scope="popover"][data-state="open"], [role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]',
      );
      if (hasOpenOverlay) return;

      close();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeOnEsc, close]);

  // Derived Values
  const activeEntry = stack[stack.length - 1] ?? null;
  const resolvedMaxW = activeEntry?.maxW ?? maxW;
  const resolvedVariant = activeEntry?.variant ?? variant;
  const canGoBack = stack.length > 1;

  const stateValue = useMemo<ContextPanelStateValue>(
    () => ({
      isOpen,
      canGoBack,
      content: activeEntry?.content ?? null,
      stack,
      maxW: resolvedMaxW,
      variant: resolvedVariant,
    }),
    [isOpen, canGoBack, activeEntry, stack, resolvedMaxW, resolvedVariant],
  );

  const actionsValue = useMemo<ContextPanelActionsValue>(
    () => ({ open, push, restore, back, close, toggle }),
    [open, push, restore, back, close, toggle],
  );

  return (
    <ContextPanelActionsContext.Provider value={actionsValue}>
      <ContextPanelStateContext.Provider value={stateValue}>
        {registry && <ContextPanelRegistryBridge registry={registry} />}
        {children}
      </ContextPanelStateContext.Provider>
    </ContextPanelActionsContext.Provider>
  );
};

const ContextPanelTrigger = (props: ContextPanelTriggerProps) => {
  // Props
  const { content, children } = props;

  // Contexts — subscribe only to stable actions so Triggers do not re-render on state changes
  const { open } = useContextPanelActions();

  if (!isValidElement(children)) {
    return null;
  }

  const child = children as ReactElement<{
    onClick?: (event: MouseEvent<HTMLElement>) => void;
  }>;

  return cloneElement(child, {
    onClick: (event: MouseEvent<HTMLElement>) => {
      child.props.onClick?.(event);
      if (!event.defaultPrevented) {
        open(content);
      }
    },
  });
};

const ContextPanelContentVariantContext = createContext<"default" | "full">(
  "default",
);

const ContextPanelContent = forwardRef<
  HTMLDivElement,
  ContextPanelContentProps
>(function ContextPanelContent(props, ref) {
  // Props
  const {
    "aria-label": ariaLabel = "Context panel",
    variant: contentVariant = "default",
    ...restProps
  } = props;

  // Stores
  const radii = useThemeRadii();

  // Contexts
  const { isOpen, stack, maxW, variant } = useContextPanelState();

  // Hooks
  const isSmallViewport = useIsSmallViewport();

  // Derived Values
  const isOverlay = variant === "overlay";
  const isFullContent = contentVariant === "full";
  const lastIdx = stack.length - 1;

  // Keep every stack entry mounted with visibility toggling so scrollTop and
  // local state survive push/back navigation without display:none resets.
  const stackNode = (
    <ContextPanelContentVariantContext.Provider value={contentVariant}>
      <Box pos={"relative"} flex={1} minH={0} w={"full"} overflow={"hidden"}>
        {stack.map((entry, idx) => {
          const isActive = idx === lastIdx;
          return (
            <Box
              key={entry.id}
              pos={"absolute"}
              inset={0}
              display={"flex"}
              flexDir={"column"}
              minH={0}
              w={"full"}
              h={"full"}
              overflow={"hidden"}
              visibility={isActive ? "visible" : "hidden"}
              pointerEvents={isActive ? "auto" : "none"}
              aria-hidden={!isActive || undefined}
              inert={!isActive || undefined}
            >
              {entry.content}
            </Box>
          );
        })}
      </Box>
    </ContextPanelContentVariantContext.Provider>
  );

  if (isSmallViewport) {
    return (
      <Box
        key={"mobile-sheet"}
        ref={ref}
        as={"aside"}
        role={isOpen ? "dialog" : undefined}
        aria-modal={isOpen || undefined}
        aria-label={ariaLabel}
        aria-hidden={!isOpen}
        inert={!isOpen || undefined}
        pos={"fixed"}
        inset={0}
        zIndex={"modal"}
        w={"full"}
        h={"100dvh"}
        bg={"bg.body"}
        display={"flex"}
        flexDir={"column"}
        overflow={"hidden"}
        pointerEvents={isOpen ? "auto" : "none"}
        opacity={isOpen ? 1 : 0}
        transform={isOpen ? "translateX(0)" : "translateX(100%)"}
        transition={
          "transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms"
        }
        {...restProps}
      >
        {stackNode}
      </Box>
    );
  }

  if (isOverlay) {
    return (
      <Box
        key={"overlay"}
        ref={ref}
        as={"aside"}
        aria-label={ariaLabel}
        aria-hidden={!isOpen}
        inert={!isOpen || undefined}
        pos={"absolute"}
        top={0}
        right={0}
        bottom={0}
        zIndex={10}
        w={"full"}
        maxW={maxW}
        h={"full"}
        display={"flex"}
        flexDir={"column"}
        overflow={"hidden"}
        pointerEvents={isOpen ? "auto" : "none"}
        opacity={isOpen ? 1 : 0}
        transform={isOpen ? "translateX(0)" : "translateX(100%)"}
        borderLeft={isFullContent ? "1px solid" : undefined}
        borderColor={isFullContent ? "border.subtle" : undefined}
        transition={"transform 180ms, opacity 180ms"}
        {...restProps}
      >
        {stackNode}
      </Box>
    );
  }

  return (
    <Box
      key={"push"}
      ref={ref}
      as={"aside"}
      aria-label={ariaLabel}
      aria-hidden={!isOpen}
      inert={!isOpen || undefined}
      pos={"relative"}
      zIndex={1}
      flexShrink={0}
      w={isOpen ? "full" : "0px"}
      maxW={isOpen ? maxW : "0px"}
      h={"full"}
      overflow={"hidden"}
      pointerEvents={isOpen ? "auto" : "none"}
      transition={"max-width 180ms, width 180ms, padding 180ms"}
      p={!isFullContent && isOpen ? 4 : 0}
      pl={0}
    >
      <Box
        w={"full"}
        maxW={maxW}
        h={"full"}
        rounded={isFullContent ? undefined : radii.container}
        overflow={isFullContent ? undefined : "hidden"}
        borderLeft={isFullContent ? "1px solid" : undefined}
        borderColor={isFullContent ? "border.subtle" : undefined}
        display={"flex"}
        flexDir={"column"}
        {...restProps}
      >
        {stackNode}
      </Box>
    </Box>
  );
});

const ContextPanelCloseButton = (
  props: Parameters<typeof HeaderCloseButton>[0],
) => {
  // Props
  const { onClick, ml = "auto", ...restProps } = props;

  // Contexts
  const { close } = useContextPanelActions();

  return (
    <HeaderCloseButton
      ml={ml}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          close();
        }
      }}
      {...restProps}
    />
  );
};

const ContextPanelHeader = forwardRef<HTMLDivElement, ContextPanelHeaderProps>(
  function ContextPanelHeader(props, ref) {
    // Props
    const {
      children,
      withCloseButton = true,
      withBackButton = true,
      ...restProps
    } = props;

    // Contexts
    const { canGoBack } = useContextPanelState();
    const { back } = useContextPanelActions();

    return (
      <HeaderContainer
        ref={ref}
        pos={"relative"}
        justify={"center"}
        minH={"headerH"}
        px={14}
        py={2}
        {...restProps}
      >
        {withBackButton && canGoBack && (
          <BackButton
            pos={"absolute"}
            left={3.5}
            top={"50%"}
            transform={"translateY(-50%)"}
            size={"2xs"}
            variant={"subtle"}
            bg={"an0"}
            rounded={"full"}
            preventNativeBack={true}
            onClick={back}
          />
        )}

        {children}

        {withCloseButton && (
          <ContextPanelCloseButton
            pos={"absolute"}
            right={3.5}
            top={"50%"}
            transform={"translateY(-50%)"}
            ml={0}
          />
        )}
      </HeaderContainer>
    );
  },
);

const ContextPanelTitle = (props: ContextPanelTitleProps) => {
  // Props
  const { ...restProps } = props;

  return (
    <P
      fontWeight={"semibold"}
      textAlign={"center"}
      lineClamp={1}
      {...restProps}
    />
  );
};

const ContextPanelBody = forwardRef<HTMLDivElement, ContextPanelBodyProps>(
  function ContextPanelBody(props, ref) {
    // Props
    const { children, ...restProps } = props;

    return (
      <VScrollContainer
        ref={ref}
        flex={1}
        minH={0}
        transition={"none"}
        p={4}
        scrollbarGutter={"stable"}
        {...restProps}
      >
        {children}
      </VScrollContainer>
    );
  },
);

const ContextPanelFooter = forwardRef<HTMLDivElement, ContextPanelFooterProps>(
  function ContextPanelFooter(props, ref) {
    // Props
    const { children, ...restProps } = props;

    // Contexts
    const contentVariant = useContext(ContextPanelContentVariantContext);
    const isFullContent = contentVariant === "full";

    return (
      <HStack
        ref={ref}
        justifyContent={"stretch"}
        p={4}
        borderTop={isFullContent ? "1px solid" : undefined}
        borderColor={isFullContent ? "border.subtle" : undefined}
        {...restProps}
      >
        {children}
      </HStack>
    );
  },
);

export const ContextPanel = {
  Root: ContextPanelRoot,
  Content: ContextPanelContent,
  Trigger: ContextPanelTrigger,
  CloseButton: ContextPanelCloseButton,
  Header: ContextPanelHeader,
  Title: ContextPanelTitle,
  Body: ContextPanelBody,
  Footer: ContextPanelFooter,
};
