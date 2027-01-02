// src/design-system/components/overlay/nav-modal/nav-modal.tsx

import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import type {
  NavModalContentProps,
  NavModalContextValue,
  NavModalPageBodyProps,
  NavModalPageFooterProps,
  NavModalPageHeaderProps,
  NavModalPageProps,
  NavModalRootProps,
  NavModalSidebarBodyProps,
  NavModalSidebarFooterProps,
  NavModalSidebarHeaderProps,
  NavModalSidebarProps,
  NavModalTriggerProps,
} from "@/design-system/components/overlay/nav-modal/nav-modal.type";
import { useIsSmallViewport } from "@/design-system/hooks/use-is-small-viewport";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const NavModalContext = createContext<NavModalContextValue | null>(null);

// Tracks NavModal keys whose activeKey transition pushed a history entry in this session
const pushedNavKeys = new Set<string>();

export function useNavModalContext(): NavModalContextValue {
  const ctx = useContext(NavModalContext);
  if (!ctx) {
    throw new Error("useNavModalContext must be used within NavModal.Root");
  }
  return ctx;
}

// ---------------------------------------------------------------------------

const NavModalRoot = (props: NavModalRootProps) => {
  // Props
  const {
    modalKey,
    defaultActiveKey = null,
    activeKey: controlledActiveKey,
    onActiveKeyChange,
    onClose,
    clearSearchKeys,
    splitMode = "drilldown",
    size = "5xl",
    children,
  } = props;

  // States
  const [internalActiveKey, setInternalActiveKey] = useState<string | null>(
    defaultActiveKey,
  );
  const isControlled = controlledActiveKey !== undefined;
  const resolvedActiveKey = isControlled
    ? controlledActiveKey
    : internalActiveKey;

  // Hooks
  const {
    isOpen,
    open,
    close: closeDisclosure,
  } = usePopDisclosure({
    modalKey,
    depth:
      isControlled && splitMode === "drilldown" && resolvedActiveKey ? 2 : 1,
    clearSearchKeys,
  });
  const isSmallViewport = useIsSmallViewport();

  const close = useCallback(() => {
    onClose?.();
    closeDisclosure();
  }, [onClose, closeDisclosure]);

  // Reset uncontrolled nav state to index whenever the modal closes
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen && !isControlled) {
      setInternalActiveKey(defaultActiveKey);
    }
  }

  // Effects
  useEffect(() => {
    if (!isOpen || !resolvedActiveKey) {
      pushedNavKeys.delete(modalKey);
    }
  }, [isOpen, resolvedActiveKey, modalKey]);

  // Handlers
  const setActiveKey = useCallback(
    (nextKey: string | null) => {
      if (isControlled) {
        if (!resolvedActiveKey && nextKey) {
          pushedNavKeys.add(modalKey);
        } else if (!nextKey) {
          pushedNavKeys.delete(modalKey);
        }
      } else {
        setInternalActiveKey(nextKey);
      }
      onActiveKeyChange?.(nextKey);
    },
    [isControlled, modalKey, onActiveKeyChange, resolvedActiveKey],
  );

  const back = useCallback(() => {
    if (!resolvedActiveKey) {
      close();
      return;
    }
    if (pushedNavKeys.has(modalKey)) {
      pushedNavKeys.delete(modalKey);
      window.history.back();
      return;
    }
    // Deep-linked directly to an active nav: replace URL back to the nav list
    setActiveKey(null);
  }, [close, modalKey, resolvedActiveKey, setActiveKey]);

  const contextValue = useMemo<NavModalContextValue>(
    () => ({
      modalKey,
      activeKey: resolvedActiveKey,
      setActiveKey,
      open,
      close,
      back,
      isSmallViewport,
      splitMode,
    }),
    [
      modalKey,
      resolvedActiveKey,
      setActiveKey,
      open,
      close,
      back,
      isSmallViewport,
      splitMode,
    ],
  );

  return (
    <NavModalContext.Provider value={contextValue}>
      <Modal.Root
        modalKey={modalKey}
        opened={isOpen}
        open={open}
        close={close}
        size={isSmallViewport ? "full" : size}
        dialogClickOriginAnimation
        drawerPlacement={"end"}
        drawerSwipeToDismiss={false}
      >
        {children}
      </Modal.Root>
    </NavModalContext.Provider>
  );
};

const NavModalTrigger = (props: NavModalTriggerProps) => {
  return <Modal.Trigger {...props} />;
};

const NavModalContent = (props: NavModalContentProps) => {
  // Props
  const { children, ...restProps } = props;

  // Contexts
  const { isSmallViewport, splitMode } = useNavModalContext();

  return (
    <Modal.Content
      display={"flex"}
      flexDir={"column"}
      overflow={"clip"}
      h={!isSmallViewport ? "600px" : "full"}
      bg={
        isSmallViewport
          ? splitMode === "content-only-mobile"
            ? "bg.canvas"
            : "bg.body"
          : undefined
      }
      border={isSmallViewport ? "none" : undefined}
      pb={isSmallViewport ? 0 : undefined}
      {...restProps}
    >
      <Modal.Body display={"flex"} flexDir={"column"} overflow={"hidden"} p={0}>
        <HStack flex={1} h={"full"} overflow={"clip"}>
          {children}
        </HStack>
      </Modal.Body>
    </Modal.Content>
  );
};

const NavModalSidebar = (props: NavModalSidebarProps) => {
  // Contexts
  const { activeKey, isSmallViewport, splitMode } = useNavModalContext();

  if (isSmallViewport && (splitMode === "content-only-mobile" || activeKey)) {
    return null;
  }

  return (
    <VStack
      h={"full"}
      overflow={"hidden"}
      minW={["full", null, "250px"]}
      w={isSmallViewport ? "full" : "250px"}
      bg={"bg.body"}
      flexShrink={0}
      {...props}
    />
  );
};

const NavModalSidebarHeader = (props: NavModalSidebarHeaderProps) => {
  return (
    <HStack
      align={"center"}
      justify={"space-between"}
      h={"headerH"}
      p={2}
      {...props}
    />
  );
};

const NavModalSidebarBody = (props: NavModalSidebarBodyProps) => {
  return <VStack flex={1} overflowY={"auto"} w={"full"} p={2} {...props} />;
};

const NavModalSidebarFooter = (props: NavModalSidebarFooterProps) => {
  return <HStack p={2} {...props} />;
};

const NavModalPage = (props: NavModalPageProps) => {
  // Contexts
  const { activeKey, isSmallViewport, splitMode } = useNavModalContext();

  if (splitMode === "drilldown" && isSmallViewport && !activeKey) {
    return null;
  }

  return (
    <VStack
      flex={1}
      h={"full"}
      overflow={"hidden"}
      bg={"bg.canvas"}
      {...props}
    />
  );
};

const NavModalPageHeader = (props: NavModalPageHeaderProps) => {
  return (
    <HStack
      align={"center"}
      justify={"space-between"}
      h={"headerH"}
      p={2}
      {...props}
    />
  );
};

const NavModalPageBody = (props: NavModalPageBodyProps) => {
  return <VScrollContainer flex={1} p={6} {...props} />;
};

const NavModalPageFooter = (props: NavModalPageFooterProps) => {
  return <HStack p={2} {...props} />;
};

export const NavModal = {
  Root: NavModalRoot,
  Trigger: NavModalTrigger,
  Content: NavModalContent,
  Sidebar: NavModalSidebar,
  SidebarHeader: NavModalSidebarHeader,
  SidebarBody: NavModalSidebarBody,
  SidebarFooter: NavModalSidebarFooter,
  Page: NavModalPage,
  PageHeader: NavModalPageHeader,
  PageBody: NavModalPageBody,
  PageFooter: NavModalPageFooter,
};
