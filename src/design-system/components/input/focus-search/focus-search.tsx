// src/design-system/components/input/focus-search/focus-search.tsx

import EmptyState from "@/design-system/components/feedback/empty-state/empty-state";
import { StateNoResult } from "@/design-system/components/feedback/state-no-result/state.no-result";

import type {
  FocusSearchResultItemProps,
  FocusSearchTriggerProps,
  FocusTriggerContextValue,
} from "@/design-system/components/input/focus-search/focus-search.type";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { VScrollContainer } from "@/design-system/components/layout/scroll-container/scroll-container";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { Kbd } from "@/design-system/components/typography/kbd/kbd";
import { P } from "@/design-system/components/typography/p/p";
import { useSearchInput } from "@/design-system/hooks/use-search-input";
import { useSearchParam } from "@/design-system/hooks/use-search-param";
import { useThemeStore } from "@/design-system/stores/theme-store";
import type {
  SearchIndex,
  SearchIndexItem,
} from "@/design-system/types/search.type";
import { t } from "@/shared/libs/i18n";
import { back } from "@/shared/utils/client/navigation";
import { isEmptyArray } from "@/shared/utils/data/array";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

const FocusTriggerContext = createContext<FocusTriggerContextValue | undefined>(
  undefined,
);

const useFocusTriggerContext = () => {
  const context = useContext(FocusTriggerContext);
  if (!context)
    throw new Error(
      "useFocusTriggerContext must be used within FocusSearch.Root",
    );
  return context;
};

// ---------------------------------------------------------------------------

export const FocusSearchTrigger = <T,>(props: FocusSearchTriggerProps<T>) => {
  // Props
  const {
    children,
    modalKey,
    queryKey,
    searchIndex,
    hasPermission,
    onResultSelect,
    enableShortcut = false,
  } = props;

  // Hooks
  const {
    modalKey: resolvedModalKey,
    isOpen,
    open,
    close,
  } = usePopDisclosure({
    modalKey,
  });

  // Effects — global Ctrl/Cmd + K shortcut when enabled
  useEffect(() => {
    if (!enableShortcut || typeof window === "undefined") return;

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.altKey || event.shiftKey) return;
      if (!(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() !== "k") return;

      event.preventDefault();
      if (isOpen) {
        close();
      } else {
        open();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [enableShortcut, isOpen, open, close]);

  return (
    <FocusTriggerContext.Provider
      value={{
        modalKey: resolvedModalKey,
        queryKey,
        searchIndex: searchIndex as SearchIndex,
        hasPermission,
        onResultSelect: onResultSelect as
          ((result: SearchIndexItem) => void) | undefined,
      }}
    >
      <Modal.Root
        modalKey={resolvedModalKey}
        opened={isOpen}
        open={open}
        close={close}
        size={"sm"}
      >
        <Modal.Trigger>{children}</Modal.Trigger>

        <Modal.Content>
          <Modal.Body display="flex" flexDir="column" p={0}>
            <FocusSearchBody />
          </Modal.Body>

          <Modal.Footer borderTop="1px solid" borderColor="border.subtle">
            <FocusSearchFooter />
          </Modal.Footer>
        </Modal.Content>
      </Modal.Root>
    </FocusTriggerContext.Provider>
  );
};

const FocusSearchResultItem = (
  props: FocusSearchResultItemProps & { isSelected?: boolean },
) => {
  // Props
  const {
    result,
    onResultSelect,
    idx,
    selectedIdx,
    setSelectedIdx,
    ...restProps
  } = props;

  // Stores
  const radii = useThemeStore((s) => s.theme.radii);

  // Derived Values
  const isSelected = idx === selectedIdx;

  // Scroll selected item into view
  useEffect(() => {
    if (isSelected) {
      const el = document.getElementById(`focus-search-item-${result.id}`);
      if (el) {
        el.scrollIntoView({ block: "nearest" });
      }
    }
  }, [isSelected, result.id]);

  return (
    <VStack
      id={`focus-search-item-${result.id}`}
      gap={0.5}
      justify={"center"}
      minH={"40px"}
      rounded={radii.component}
      px={3}
      py={2}
      cursor={"pointer"}
      transition={"200ms"}
      bg={isSelected ? "bg.subtle" : undefined}
      _hover={{ bg: "bg.subtle" }}
      onClick={() => onResultSelect?.(result)}
      onMouseEnter={() => {
        setSelectedIdx(idx);
      }}
      {...restProps}
    >
      <P fontWeight={"medium"}>{result.title}</P>
      {result.description && (
        <P fontSize={"sm"} color={"fg.subtle"}>
          {result.description}
        </P>
      )}
    </VStack>
  );
};

const FocusSearchBody = () => {
  const { queryKey, searchIndex, hasPermission, onResultSelect } =
    useFocusTriggerContext();
  const { queryValue } = useSearchParam(queryKey);
  const [query, setQuery] = useState<string>(queryValue ?? "");

  const visibleSearchIndex = useMemo(() => {
    if (!hasPermission) return searchIndex;
    return searchIndex.filter((item) => hasPermission(item.permission));
  }, [searchIndex, hasPermission]);

  const { results, recentResults, addRecent, clearAllRecent } = useSearchInput(
    queryKey,
    query,
    visibleSearchIndex,
  );

  const hasQuery = !!query.trim();

  const items = hasQuery ? results : recentResults;
  const [selectedIdx, setSelectedIdx] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  function handleValueChange(value: string) {
    setQuery(value);
    setSelectedIdx(0);
  }

  function handleSelect(result: SearchIndexItem) {
    setTimeout(() => {
      addRecent(result.id);
    }, 200);
    onResultSelect?.(result);
    back();
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (isEmptyArray(items)) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((prev) => (prev + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((prev) => (prev - 1 + items.length) % items.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const current = items[selectedIdx];
      if (current) handleSelect(current);
    }
  };

  return (
    <VStack gap={2} overflowY={"auto"} py={2}>
      <HStack px={2}>
        <SearchInput
          ref={inputRef}
          placeholder={t["action.search"]()}
          onValueChange={handleValueChange}
          w={"full"}
          autoFocus={true}
          onKeyDown={handleKeyDown}
        />
      </HStack>

      <VScrollContainer h={"350px"} px={2}>
        {!hasQuery && (
          <>
            {isEmptyArray(recentResults) && (
              <EmptyState
                title={t["common.search_empty_title"]()}
                description={t["common.search_empty_description"]()}
              />
            )}

            {!isEmptyArray(recentResults) && (
              <>
                <HStack justify="space-between" px={4} mt={2} mb={1}>
                  <P fontSize={"sm"} color={"fg.subtle"}>
                    {t["common.recent"]()}
                  </P>

                  <P
                    fontSize={"sm"}
                    color={"fg.subtle"}
                    cursor={"pointer"}
                    onClick={clearAllRecent}
                  >
                    {t["action.clear"]()}
                  </P>
                </HStack>

                <VStack gap={1}>
                  {items.map((result, idx) => (
                    <FocusSearchResultItem
                      key={result.id}
                      result={result}
                      onResultSelect={handleSelect}
                      idx={idx}
                      selectedIdx={selectedIdx}
                      setSelectedIdx={setSelectedIdx}
                    />
                  ))}
                </VStack>
              </>
            )}
          </>
        )}

        {hasQuery && (
          <>
            {isEmptyArray(results) && <StateNoResult query={query} />}

            {!isEmptyArray(results) && (
              <VStack gap={1}>
                {items.map((result, idx) => (
                  <FocusSearchResultItem
                    key={result.id}
                    result={result}
                    onResultSelect={handleSelect}
                    idx={idx}
                    selectedIdx={selectedIdx}
                    setSelectedIdx={setSelectedIdx}
                  />
                ))}
              </VStack>
            )}
          </>
        )}
      </VScrollContainer>
    </VStack>
  );
};

const FocusSearchFooter = () => (
  <HStack align="center" gap={4}>
    <HStack align="center" gap={2}>
      <Kbd fontSize={"sm"}>↑</Kbd>
      <Kbd fontSize={"sm"}>↓</Kbd>

      <P fontSize="xs" color="fg.subtle">
        {t["common.navigate"]()}
      </P>
    </HStack>

    <HStack align="center" gap={2}>
      <Kbd fontSize={"sm"}>↵</Kbd>

      <P fontSize="xs" color="fg.subtle">
        {t["action.select"]()}
      </P>
    </HStack>

    <HStack align="center" gap={2}>
      <Kbd>Esc</Kbd>

      <P fontSize="xs" color="fg.subtle">
        {t["action.close"]()}
      </P>
    </HStack>
  </HStack>
);
