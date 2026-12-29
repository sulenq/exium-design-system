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
  ContextPanelRootProps,
  ContextPanelStackEntry,
  ContextPanelStateValue,
  ContextPanelTriggerProps,
} from "@/design-system/components/overlay/context-panel/context-panel.type";
import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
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
  const { open, push, back, close, toggle } = useContextPanelActions();

  return {
    isOpen,
    canGoBack,
    open,
    push,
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
    back: actions.back,
    close: actions.close,
    toggle: actions.toggle,
  };
}

function hasOverlaySearchParam(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  return params.has("overlay") || params.has("activeModalKey");
}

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
  } = props;

  // Hooks
  const instanceId = useId();
  const isSmallViewport = useIsSmallViewport();

  // States
  const [isOpen, setIsOpen] = useState(defaultOpen);
  // Keep last rendered entry across close animations so the panel never flashes or jumps.
  const [stack, setStack] = useState<ContextPanelStackEntry[]>(() =>
    defaultContent !== null
      ? [{ id: 0, content: defaultContent, maxW: null, variant: null }]
      : [],
  );

  // Refs
  const isOpenRef = useRef(isOpen);
  const stackRef = useRef(stack);
  const nextIdRef = useRef(1);
  const historyDepthRef = useRef(0);
  const hadOverlayParamRef = useRef(false);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    stackRef.current = stack;
  }, [stack]);

  // Handlers
  const pushHistoryEntry = useCallback(
    (depth: number) => {
      if (!syncHistory || typeof window === "undefined") return;
      const currentState =
        window.history.state && typeof window.history.state === "object"
          ? window.history.state
          : {};
      window.history.pushState(
        {
          ...currentState,
          __contextPanelId: instanceId,
          __contextPanelDepth: depth,
        },
        "",
      );
      historyDepthRef.current = depth;
    },
    [syncHistory, instanceId],
  );

  const open = useCallback(
    (nextContent: ReactNode, options?: ContextPanelOpenOptions) => {
      const entry: ContextPanelStackEntry = {
        id: nextIdRef.current++,
        content: nextContent,
        maxW: options?.maxW ?? null,
        variant: options?.variant ?? null,
      };
      setStack([entry]);
      const wasOpen = isOpenRef.current;
      setIsOpen(true);
      hadOverlayParamRef.current = hasOverlaySearchParam();

      if (!wasOpen) {
        pushHistoryEntry(1);
      } else if (syncHistory && typeof window !== "undefined") {
        // Keep history synchronized when replacing root content while already open
        const currentState =
          window.history.state && typeof window.history.state === "object"
            ? window.history.state
            : {};
        window.history.replaceState(
          {
            ...currentState,
            __contextPanelId: instanceId,
            __contextPanelDepth: 1,
          },
          "",
        );
        historyDepthRef.current = 1;
      }
    },
    [pushHistoryEntry, syncHistory, instanceId],
  );

  const push = useCallback(
    (nextContent: ReactNode, options?: ContextPanelOpenOptions) => {
      if (!isOpenRef.current || stackRef.current.length === 0) {
        open(nextContent, options);
        return;
      }
      const entry: ContextPanelStackEntry = {
        id: nextIdRef.current++,
        content: nextContent,
        maxW: options?.maxW ?? null,
        variant: options?.variant ?? null,
      };
      const nextDepth = stackRef.current.length + 1;
      setStack((prev) => [...prev, entry]);
      pushHistoryEntry(nextDepth);
    },
    [open, pushHistoryEntry],
  );

  const back = useCallback(() => {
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

    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, [syncHistory]);

  const close = useCallback(() => {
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
    setIsOpen(false);
  }, [syncHistory]);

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
      maxW: resolvedMaxW,
      variant: resolvedVariant,
    }),
    [isOpen, canGoBack, activeEntry, resolvedMaxW, resolvedVariant],
  );

  const actionsValue = useMemo<ContextPanelActionsValue>(
    () => ({ open, push, back, close, toggle }),
    [open, push, back, close, toggle],
  );

  return (
    <ContextPanelActionsContext.Provider value={actionsValue}>
      <ContextPanelStateContext.Provider value={stateValue}>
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

const ContextPanelContent = forwardRef<
  HTMLDivElement,
  ContextPanelContentProps
>(function ContextPanelContent(props, ref) {
  // Props
  const { "aria-label": ariaLabel = "Context panel", ...restProps } = props;

  // Contexts
  const { isOpen, content, maxW, variant } = useContextPanelState();

  // Hooks
  const isSmallViewport = useIsSmallViewport();

  // Derived Values
  const isOverlay = variant === "overlay";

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
        {content}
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
        transition={"transform 180ms, opacity 180ms"}
        {...restProps}
      >
        {content}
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
      flexShrink={0}
      w={isOpen ? "full" : "0px"}
      maxW={isOpen ? maxW : "0px"}
      h={"full"}
      overflow={"hidden"}
      pointerEvents={isOpen ? "auto" : "none"}
      transition={"max-width 180ms, width 180ms"}
      {...restProps}
    >
      <Box
        w={"full"}
        maxW={maxW}
        h={"full"}
        display={"flex"}
        flexDir={"column"}
      >
        {content}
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

    // Hooks
    const isSmallViewport = useIsSmallViewport();

    return (
      <HeaderContainer ref={ref} gap={2} {...restProps}>
        {withBackButton && (canGoBack || isSmallViewport) && (
          <BackButton size={"xs"} preventNativeBack={true} onClick={back} />
        )}

        {children}

        {withCloseButton && (!isSmallViewport || !withBackButton) && (
          <ContextPanelCloseButton />
        )}
      </HeaderContainer>
    );
  },
);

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

    return (
      <HStack
        ref={ref}
        justifyContent={"stretch"}
        p={4}
        borderTop={"1px solid"}
        borderColor={"border.subtle"}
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
  Body: ContextPanelBody,
  Footer: ContextPanelFooter,
};
