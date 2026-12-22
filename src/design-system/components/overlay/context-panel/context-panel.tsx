// src/design-system/components/overlay/context-panel/context-panel.tsx

"use client";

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
  ContextPanelRootProps,
  ContextPanelStateValue,
  ContextPanelTriggerProps,
} from "@/design-system/components/overlay/context-panel/context-panel.type";
import { HeaderContainer } from "@/design-system/components/shell/header-container/header-container";
import {
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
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
  const { isOpen } = useContextPanelState();
  const { open, close, toggle } = useContextPanelActions();

  return {
    isOpen,
    open,
    close,
    toggle,
  };
}

const ContextPanelRoot = (props: ContextPanelRootProps) => {
  // Props
  const { children, maxW = "420px", mode = "push", closeOnEsc = true } = props;

  // States
  const [isOpen, setIsOpen] = useState(false);
  // Keep last rendered content across close animations so the panel never flashes empty.
  const [content, setContent] = useState<ReactNode | null>(null);
  const isOpenRef = useRef(isOpen);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  // Handlers
  const open = useCallback((nextContent: ReactNode) => {
    setContent(nextContent);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  const toggle = useCallback((nextContent: ReactNode) => {
    if (isOpenRef.current) {
      setIsOpen(false);
      return;
    }
    setContent(nextContent);
    setIsOpen(true);
  }, []);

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

      setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeOnEsc]);

  // Derived Values
  const stateValue = useMemo<ContextPanelStateValue>(
    () => ({ isOpen, content, maxW, mode }),
    [isOpen, content, maxW, mode],
  );

  const actionsValue = useMemo<ContextPanelActionsValue>(
    () => ({ open, close, toggle }),
    [open, close, toggle],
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
  const {
    "aria-label": ariaLabel = "Context panel",
    bg = "bg.body",
    borderColor = "border.subtle",
    ...restProps
  } = props;

  // Contexts
  const { isOpen, content, maxW, mode } = useContextPanelState();

  // Derived Values
  const isOverlay = mode === "overlay";

  if (isOverlay) {
    return (
      <Box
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
        bg={bg}
        borderLeft={"1px solid"}
        borderColor={borderColor}
        shadow={"md"}
        pointerEvents={isOpen ? "auto" : "none"}
        opacity={isOpen ? 1 : 0}
        transform={isOpen ? "translateX(0)" : "translateX(100%)"}
        transition={"transform 180ms ease, opacity 180ms ease"}
        {...restProps}
      >
        {content}
      </Box>
    );
  }

  return (
    <Box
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
      transition={"max-width 180ms ease, width 180ms ease"}
      bg={bg}
      borderLeft={isOpen ? "1px solid" : "0px solid"}
      borderColor={borderColor}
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
    const { children, withCloseButton = true, ...restProps } = props;

    return (
      <HeaderContainer ref={ref} {...restProps}>
        {children}

        {withCloseButton && <ContextPanelCloseButton />}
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
