// src/features/design-system-docs/components/demo/common-shell-order-demo.tsx

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import { Collapsible } from "@/design-system/components/disclosure/collapsible/collapsible";
import { Floorplan } from "@/design-system/components/floorplan/components/floorplan";
import type {
  FloorPlanData,
  PlacedFloorplanObject,
} from "@/design-system/components/floorplan/types/floorplan.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { SearchInput } from "@/design-system/components/input/search-input/search-input";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { Grid, SimpleGrid } from "@/design-system/components/layout/grid/grid";
import {
  ContextPanel,
  useContextPanel,
} from "@/design-system/components/overlay/context-panel/context-panel";
import { usePopDisclosure } from "@/design-system/components/overlay/hooks/use-pop-disclosure";
import { Modal } from "@/design-system/components/overlay/modal/modal";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import { useFlipLayout } from "@/design-system/hooks/use-flip-layout";
import { usePanelColumnLayout } from "@/design-system/hooks/use-panel-column-layout";
import {
  useThemeColorPalette,
  useThemeRadii,
} from "@/design-system/stores/theme-store";
import type {
  DemoCartItem,
  DemoCartMenuGroup,
  DemoDiscountOption,
  DemoOrderCartContextValue,
  DemoOrderItem,
  DemoTableOption,
  DemoTableViewMode,
} from "@/features/design-system-docs/types/demo.type";
import { isEmptyArray } from "@/shared/utils/data/array";
import { formatShortK } from "@/shared/utils/formatter/number.formatter";
import {
  CaretDownIcon,
  CheckIcon,
  CoffeeIcon,
  FlameIcon,
  ListIcon,
  MapTrifoldIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  ShoppingCartIcon,
  SnowflakeIcon,
  TableIcon,
  TagIcon,
} from "@phosphor-icons/react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const ORDER_GRID_MIN_CARD_WIDTH_PX = 300;
const ORDER_GRID_GAP_PX = 12; // matches gap={3}
const ORDER_GRID_PADDING_X_PX = 48; // matches px={6} left + right

const DEMO_ORDER_CATEGORIES = [
  { key: "all", label: "All", count: 40 },
  { key: "coffee", label: "Coffee", count: 12 },
  { key: "main", label: "Main course", count: 8 },
  { key: "drinks", label: "Drinks", count: 14 },
  { key: "desserts", label: "Desserts", count: 6 },
];

const DEMO_ORDER_ITEMS: DemoOrderItem[] = [
  {
    id: "americano",
    name: "Americano",
    price: 3.5,
    category: "coffee",
    isIced: true,
    tint: "#4A2C20",
    note: "No Sugar, Less Sugar",
  },
  {
    id: "cafe-latte",
    name: "Cafe Latte",
    price: 4.5,
    category: "coffee",
    isIced: true,
    tint: "#B68452",
    note: "Regular, Fresh Milk",
  },
  {
    id: "spanish-latte",
    name: "Spanish Latte",
    price: 5.0,
    category: "coffee",
    isIced: true,
    tint: "#C68642",
    note: "Regular, Sweet Milk",
  },
  {
    id: "caramel-latte",
    name: "Caramel Latte",
    price: 4.8,
    category: "coffee",
    isIced: true,
    tint: "#B0703B",
    note: "Regular, Caramel Drizzle",
  },
  {
    id: "vanilla-latte",
    name: "Vanilla Latte",
    price: 4.5,
    category: "coffee",
    isIced: true,
    tint: "#C99E67",
    note: "Large, Oat Milk",
  },
  {
    id: "regal-latte",
    name: "Regal Latte",
    price: 5.0,
    category: "coffee",
    isIced: true,
    tint: "#A66A38",
    note: "Regular, Extra Crumble",
  },
  {
    id: "brown-sugar-latte",
    name: "Brown Sugar Latte",
    price: 5.2,
    category: "coffee",
    isIced: true,
    tint: "#8B5A2B",
    note: "Less Ice, Less Sugar",
  },
  {
    id: "cappuccino",
    name: "Cappuccino",
    price: 4.0,
    category: "coffee",
    isIced: false,
    tint: "#D4B48C",
    note: "Hot, Extra Foam",
  },
  {
    id: "single-espresso",
    name: "Single Espresso",
    price: 3.0,
    category: "coffee",
    isIced: false,
    tint: "#3B2219",
    note: "Hot, No Sugar",
  },
  {
    id: "mocha",
    name: "Mocha",
    price: 4.8,
    category: "coffee",
    isIced: true,
    tint: "#6F4E37",
    note: "Regular, Extra Shot",
  },
  {
    id: "orange-espresso-tonic",
    name: "Orange Espresso Tonic",
    price: 5.5,
    category: "drinks",
    isIced: true,
    tint: "#D98A2B",
    note: "Iced, Fresh Orange",
  },
  {
    id: "cold-brew-strawberry",
    name: "Cold Brew Strawberry",
    price: 5.5,
    category: "drinks",
    isIced: true,
    tint: "#9E3B3B",
    note: "Iced, Light Sweet",
  },
];

const DEMO_INITIAL_CART: DemoCartItem[] = [
  {
    lineId: "americano__iced-less-sugar",
    id: "americano",
    name: "Americano",
    price: 3.5,
    category: "coffee",
    isIced: true,
    tint: "#4A2C20",
    note: "Iced, Less Sugar",
    qty: 2,
  },
  {
    lineId: "americano__hot-regular",
    id: "americano",
    name: "Americano",
    price: 3.5,
    category: "coffee",
    isIced: false,
    tint: "#4A2C20",
    note: "Hot, Regular",
    qty: 1,
  },
  {
    lineId: "vanilla-latte__large-oat-milk",
    id: "vanilla-latte",
    name: "Vanilla Latte",
    price: 4.5,
    category: "coffee",
    isIced: true,
    tint: "#C99E67",
    note: "Large, Oat Milk",
    qty: 4,
  },
  {
    lineId: "croisant__almond-one",
    id: "croisant",
    name: "Croisant",
    price: 4.5,
    category: "pastry",
    isIced: true,
    tint: "#C99E67",
    note: "Almond one",
    qty: 1,
  },
  {
    lineId: "mocha__regular-extra-shot",
    id: "mocha",
    name: "Mocha",
    price: 4.8,
    category: "coffee",
    isIced: true,
    tint: "#6F4E37",
    note: "Regular, Extra Shot",
    qty: 2,
  },
];

const DEMO_DISCOUNTS: DemoDiscountOption[] = [
  {
    id: "member-10",
    name: "Member 10%",
    description: "Potongan khusus member terdaftar",
    kind: "percent",
    value: 10,
  },
  {
    id: "happy-hour-15",
    name: "Happy Hour 15%",
    description: "Berlaku pukul 14.00 - 17.00",
    kind: "percent",
    value: 15,
  },
  {
    id: "voucher-promo",
    name: "Voucher Promo",
    description: "Potongan langsung per transaksi",
    kind: "fixed",
    value: 5,
  },
];

const DEMO_TABLES: DemoTableOption[] = [
  { id: "table-1", number: "T1", capacity: 2, occupied: false, zone: "Indoor" },
  { id: "table-2", number: "T2", capacity: 2, occupied: true, zone: "Indoor" },
  { id: "table-3", number: "T3", capacity: 4, occupied: false, zone: "Indoor" },
  { id: "table-4", number: "T4", capacity: 4, occupied: false, zone: "Indoor" },
  { id: "table-5", number: "T5", capacity: 6, occupied: true, zone: "Indoor" },
  { id: "table-6", number: "T6", capacity: 2, occupied: false, zone: "Window" },
  {
    id: "table-7",
    number: "T7",
    capacity: 4,
    occupied: false,
    zone: "Terrace",
  },
  {
    id: "table-8",
    number: "T8",
    capacity: 4,
    occupied: false,
    zone: "Terrace",
  },
];

const DEMO_CAFE_FLOORS: FloorPlanData[] = [
  {
    id: "cafe-fl-1",
    name: "Main Floor",
    level: 1,
    elevationY: 0,
    width: 14,
    depth: 10,
    segments: [
      { id: "wall-top", kind: "wall", x1: -7, z1: -5, x2: 7, z2: -5 },
      { id: "wall-right", kind: "wall", x1: 7, z1: -5, x2: 7, z2: 5 },
      { id: "wall-bottom", kind: "glass-wall", x1: -7, z1: 5, x2: 7, z2: 5 },
      { id: "wall-left", kind: "wall", x1: -7, z1: -5, x2: -7, z2: 5 },
    ],
  },
];

const DEMO_CAFE_OBJECTS: PlacedFloorplanObject[] = [
  {
    id: "table-1",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T1",
    x: -4.5,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "ellipse",
      width: 1.2,
      depth: 1.2,
      seating: { top: 1, right: 0, bottom: 1, left: 0 },
    },
  },
  {
    id: "table-2",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T2",
    x: -1.5,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "warning",
    occupied: true,
    meta: {
      shape: "ellipse",
      width: 1.2,
      depth: 1.2,
      seating: { top: 1, right: 0, bottom: 1, left: 0 },
    },
  },
  {
    id: "table-3",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T3",
    x: 1.5,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
  {
    id: "table-4",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T4",
    x: 4.6,
    y: 0,
    z: -2.2,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
  {
    id: "table-5",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T5",
    x: -4.2,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "warning",
    occupied: true,
    meta: {
      shape: "rectangle",
      width: 2.4,
      depth: 1.2,
      seating: { top: 3, right: 0, bottom: 3, left: 0 },
    },
  },
  {
    id: "table-6",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T6",
    x: -0.8,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "ellipse",
      width: 1.2,
      depth: 1.2,
      seating: { top: 1, right: 0, bottom: 1, left: 0 },
    },
  },
  {
    id: "table-7",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T7",
    x: 2.0,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
  {
    id: "table-8",
    floorId: "cafe-fl-1",
    type: "dining-table",
    label: "T8",
    x: 4.9,
    y: 0,
    z: 2.0,
    rotationY: 0,
    status: "normal",
    occupied: false,
    meta: {
      shape: "rectangle",
      width: 1.8,
      depth: 1.1,
      seating: { top: 2, right: 0, bottom: 2, left: 0 },
    },
  },
];

const formatIdr = (amount: number): string => `Rp.${amount.toFixed(0)}`;

const buildLineId = (item: DemoOrderItem): string => {
  const noteKey = (item.note ?? "default").toLowerCase().replace(/\s+/g, "-");
  return `${item.id}__${noteKey}`;
};

// Hardcoded stackable discounts calculated before tax.
// Tax/discount ordering policy should come from owner configuration later.
const calculateDiscountTotal = (
  subtotal: number,
  appliedDiscountIds: string[],
): number => {
  if (subtotal <= 0 || isEmptyArray(appliedDiscountIds)) return 0;

  const rawDiscount = appliedDiscountIds.reduce((sum, id) => {
    const option = DEMO_DISCOUNTS.find((entry) => entry.id === id);
    if (!option) return sum;
    if (option.kind === "percent") {
      return sum + subtotal * (option.value / 100);
    }
    return sum + option.value;
  }, 0);

  return Math.min(rawDiscount, subtotal);
};

const groupCartItemsByMenu = (items: DemoCartItem[]): DemoCartMenuGroup[] => {
  const groups = new Map<string, DemoCartMenuGroup>();

  for (const item of items) {
    const existing = groups.get(item.id);
    if (existing) {
      existing.totalQty += item.qty;
      existing.totalPrice += item.price * item.qty;
      existing.lines.push(item);
      continue;
    }

    groups.set(item.id, {
      menuId: item.id,
      name: item.name,
      tint: item.tint,
      totalQty: item.qty,
      totalPrice: item.price * item.qty,
      lines: [item],
    });
  }

  return Array.from(groups.values());
};

const OrderCartContext = createContext<DemoOrderCartContextValue | null>(null);

const useOrderCart = (): DemoOrderCartContextValue => {
  const ctx = useContext(OrderCartContext);
  if (!ctx) {
    throw new Error("useOrderCart must be used within OrderCartContext");
  }
  return ctx;
};

// -------------------------------------------------------------------------------------

const OrderCartLineStepper = (props: { item: DemoCartItem }) => {
  // Props
  const { item } = props;

  // Contexts
  const { updateQty } = useOrderCart();

  return (
    <HStack align={"center"} gap={2}>
      <IconButton
        variant={"subtle"}
        rounded={"full"}
        boxSize={"28px"}
        minW={"28px"}
        aria-label={`Kurangi ${item.name}`}
        onClick={() => updateQty(item.lineId, -1)}
      >
        <AppIcon icon={MinusIcon} size={"xs"} />
      </IconButton>

      <P
        fontSize={"sm"}
        fontWeight={"semibold"}
        minW={"20px"}
        textAlign={"center"}
        mx={1}
      >
        {item.qty}
      </P>

      <IconButton
        variant={"subtle"}
        rounded={"full"}
        boxSize={"28px"}
        minW={"28px"}
        aria-label={`Tambah ${item.name}`}
        onClick={() => updateQty(item.lineId, 1)}
      >
        <AppIcon icon={PlusIcon} size={"xs"} />
      </IconButton>
    </HStack>
  );
};

const OrderCartMenuGroupRow = (props: {
  group: DemoCartMenuGroup;
  showDivider: boolean;
}) => {
  // Props
  const { group, showDivider } = props;

  // Stores
  const radii = useThemeRadii();

  // States
  const [isExpanded, setIsExpanded] = useState(false);

  // Derived Values
  const isGrouped = group.lines.length > 1;

  if (!isGrouped) {
    const singleLine = group.lines[0];

    return (
      <HStack
        align={"start"}
        gap={3}
        py={3}
        borderBottom={showDivider ? "1px solid" : "none"}
        borderColor={"border.subtle"}
      >
        <Box
          boxSize={"52px"}
          flexShrink={0}
          bg={group.tint}
          rounded={radii.component}
          display={"flex"}
          alignItems={"center"}
          justifyContent={"center"}
        >
          <AppIcon
            icon={CoffeeIcon}
            boxSize={5}
            color={"whiteAlpha.800"}
            weight={"fill"}
          />
        </Box>

        <VStack flex={1} minW={0} gap={2}>
          <HStack justify={"space-between"} gap={2}>
            <VStack minW={0} gap={"1px"}>
              <P fontSize={"sm"} fontWeight={"semibold"} lineClamp={1}>
                {singleLine.name}
              </P>

              {singleLine.note && (
                <P fontSize={"xs"} color={"fg.subtle"} lineClamp={1}>
                  {singleLine.note}
                </P>
              )}
            </VStack>

            <P fontSize={"sm"} fontWeight={"semibold"} whiteSpace={"nowrap"}>
              {formatIdr(singleLine.price * singleLine.qty)}
            </P>
          </HStack>

          <OrderCartLineStepper item={singleLine} />
        </VStack>
      </HStack>
    );
  }

  return (
    <Box
      py={3}
      borderBottom={showDivider ? "1px solid" : "none"}
      borderColor={"border.subtle"}
    >
      <Collapsible.Root
        opened={isExpanded}
        onOpenChange={(details) => setIsExpanded(details.open)}
      >
        <Collapsible.Trigger>
          <Button
            variant={"plain"}
            clicky={false}
            h={"auto"}
            p={0}
            w={"full"}
            fontWeight={"normal"}
            textAlign={"left"}
            cursor={"pointer"}
          >
            <HStack w={"full"} gap={3} align={"center"}>
              <Box
                boxSize={"52px"}
                flexShrink={0}
                bg={group.tint}
                rounded={radii.component}
                display={"flex"}
                alignItems={"center"}
                justifyContent={"center"}
              >
                <AppIcon
                  icon={CoffeeIcon}
                  boxSize={5}
                  color={"whiteAlpha.800"}
                  weight={"fill"}
                />
              </Box>

              <VStack flex={1} minW={0} gap={1}>
                <HStack justify={"space-between"} align={"center"} gap={2}>
                  <HStack align={"center"} gap={2} minW={0}>
                    <P fontSize={"sm"} fontWeight={"semibold"} lineClamp={1}>
                      {group.name}
                    </P>

                    <Badge colorPalette={"neutral"} variant={"subtle"}>
                      {`x${group.totalQty}`}
                    </Badge>
                  </HStack>

                  <P
                    fontSize={"sm"}
                    fontWeight={"semibold"}
                    whiteSpace={"nowrap"}
                  >
                    {formatIdr(group.totalPrice)}
                  </P>
                </HStack>

                <HStack justify={"space-between"} align={"center"} gap={2}>
                  <Badge colorPalette={"neutral"} variant={"subtle"}>
                    {`${group.lines.length} varian`}
                  </Badge>

                  <Box
                    color={"fg.subtle"}
                    transform={isExpanded ? "rotate(180deg)" : "rotate(0deg)"}
                    transition={"transform 160ms ease"}
                  >
                    <AppIcon icon={CaretDownIcon} size={"xs"} />
                  </Box>
                </HStack>
              </VStack>
            </HStack>
          </Button>
        </Collapsible.Trigger>

        <Collapsible.Content>
          <Box mt={2} pl={"64px"}>
            <VStack>
              {group.lines.map((line, index) => (
                <VStack
                  key={line.lineId}
                  gap={2}
                  py={2}
                  borderTop={index > 0 ? "1px solid" : "none"}
                  borderColor={"border.subtle"}
                >
                  <HStack justify={"space-between"} align={"center"} gap={2}>
                    <P fontSize={"xs"} color={"fg.muted"} lineClamp={1}>
                      {line.note ?? "Regular"}
                    </P>

                    <P
                      fontSize={"xs"}
                      fontWeight={"semibold"}
                      whiteSpace={"nowrap"}
                    >
                      {formatIdr(line.price * line.qty)}
                    </P>
                  </HStack>

                  <OrderCartLineStepper item={line} />
                </VStack>
              ))}
            </VStack>
          </Box>
        </Collapsible.Content>
      </Collapsible.Root>
    </Box>
  );
};

// -------------------------------------------------------------------------------------

const OrderDiscountModal = (props: {
  subtotal: number;
  discountTotal: number;
}) => {
  // Props
  const { subtotal, discountTotal } = props;

  // Contexts
  const { appliedDiscountIds, toggleDiscount } = useOrderCart();

  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeColorPalette();

  // Hooks
  const disclosure = usePopDisclosure({ modalKey: "order-demo-discounts" });

  // States
  const [searchQuery, setSearchQuery] = useState("");

  // Derived Values
  const hasApplied = !isEmptyArray(appliedDiscountIds);
  const badgeLabel = hasApplied
    ? String(appliedDiscountIds.length)
    : String(DEMO_DISCOUNTS.length);
  const filteredDiscounts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return DEMO_DISCOUNTS;
    return DEMO_DISCOUNTS.filter(
      (option) =>
        option.name.toLowerCase().includes(query) ||
        option.description.toLowerCase().includes(query),
    );
  }, [searchQuery]);

  // Handlers
  const handleClearDiscounts = () => {
    for (const id of appliedDiscountIds) {
      toggleDiscount(id);
    }
  };

  return (
    <Modal.Root
      modalKey={disclosure.modalKey}
      opened={disclosure.isOpen}
      open={disclosure.open}
      close={disclosure.close}
      size={"sm"}
    >
      <Modal.Trigger>
        <Button
          flex={1}
          variant={"outline"}
          colorPalette={"neutral"}
          justifyContent={"space-between"}
        >
          <HStack align={"center"} gap={1}>
            <AppIcon icon={TagIcon} size={"sm"} />

            <span>{"Discount"}</span>
          </HStack>

          <Badge
            colorPalette={hasApplied ? colorPalette : "neutral"}
            variant={"subtle"}
          >
            {badgeLabel}
          </Badge>
        </Button>
      </Modal.Trigger>

      <Modal.Content>
        <Modal.Header>
          <Modal.Title>{"Pilih Diskon"}</Modal.Title>

          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body p={4}>
          <Box mb={4}>
            <SearchInput
              value={searchQuery}
              onValueChange={setSearchQuery}
              placeholder={"Cari diskon..."}
              w={"full"}
            />
          </Box>

          {isEmptyArray(filteredDiscounts) && (
            <VStack
              align={"center"}
              justify={"center"}
              py={8}
              color={"fg.subtle"}
            >
              <P fontSize={"sm"}>{"Diskon tidak ditemukan"}</P>
            </VStack>
          )}

          {!isEmptyArray(filteredDiscounts) && (
            <VStack gap={3} w={"full"}>
              {filteredDiscounts.map((option) => {
                const isApplied = appliedDiscountIds.includes(option.id);
                const isPercent = option.kind === "percent";
                const valueLabel = isPercent
                  ? `${option.value}%`
                  : formatShortK(option.value);
                const stubSubtitle = isPercent ? "OFF" : "DISC";
                const estimatedSaving = isPercent
                  ? subtotal * (option.value / 100)
                  : Math.min(option.value, subtotal);

                return (
                  <Button
                    key={option.id}
                    variant={"plain"}
                    h={"auto"}
                    w={"full"}
                    p={0}
                    fontWeight={"normal"}
                    textAlign={"left"}
                    aria-pressed={isApplied}
                    onClick={() => toggleDiscount(option.id)}
                  >
                    <HStack
                      pos={"relative"}
                      w={"full"}
                      minH={"120px"}
                      rounded={radii.container}
                      overflow={"clip"}
                    >
                      {/* Left ticket value stub (Section 1) */}
                      <VStack
                        w={"88px"}
                        flexShrink={0}
                        align={"center"}
                        justify={"center"}
                        gap={"2px"}
                        py={3}
                        px={2}
                        roundedLeft={radii.container}
                        border={"1px solid"}
                        borderRight={"none"}
                        borderColor={
                          isApplied ? `${colorPalette}.solid` : "border.subtle"
                        }
                        bg={isApplied ? `${colorPalette}.solid` : "bg.muted"}
                        color={
                          isApplied ? `${colorPalette}.contrast` : "fg.default"
                        }
                        transition={
                          "background-color 150ms, border-color 150ms, color 150ms"
                        }
                      >
                        <P
                          fontSize={isPercent ? "2xl" : "xl"}
                          fontWeight={"bold"}
                          lineHeight={"shorter"}
                        >
                          {valueLabel}
                        </P>

                        <P
                          fontSize={"2xs"}
                          fontWeight={"semibold"}
                          letterSpacing={"wider"}
                          opacity={0.8}
                        >
                          {stubSubtitle}
                        </P>
                      </VStack>

                      {/* Right ticket details (Section 2) */}
                      <HStack
                        flex={1}
                        minW={0}
                        justify={"space-between"}
                        gap={6}
                        p={4}
                        roundedRight={radii.container}
                        border={"1px solid"}
                        borderLeft={"1px dashed"}
                        borderColor={
                          isApplied ? `${colorPalette}.solid` : "border.subtle"
                        }
                        borderLeftColor={
                          isApplied
                            ? `${colorPalette}.solid/40`
                            : "border.muted"
                        }
                        bg={isApplied ? `${colorPalette}.subtle/60` : "bg.body"}
                        transition={
                          "background-color 150ms, border-color 150ms"
                        }
                      >
                        <VStack
                          flex={1}
                          gap={1}
                          justify={"space-between"}
                          minW={0}
                        >
                          <VStack>
                            <P fontWeight={"semibold"} lineClamp={1}>
                              {option.name}
                            </P>

                            <P fontSize={"sm"} color={"fg.muted"} lineClamp={2}>
                              {option.description}
                            </P>
                          </VStack>

                          {subtotal > 0 && (
                            <P
                              fontSize={"xs"}
                              fontWeight={"medium"}
                              color={
                                isApplied ? `${colorPalette}.fg` : "fg.subtle"
                              }
                              mt={1}
                            >
                              {`Hemat Rp.${formatShortK(Math.round(estimatedSaving))}`}
                            </P>
                          )}
                        </VStack>

                        <Box
                          boxSize={"22px"}
                          flexShrink={0}
                          rounded={"full"}
                          display={"flex"}
                          alignItems={"center"}
                          justifyContent={"center"}
                          border={isApplied ? "none" : "1.5px solid"}
                          borderColor={"border.emphasized"}
                          bg={
                            isApplied ? `${colorPalette}.solid` : "transparent"
                          }
                          color={
                            isApplied
                              ? `${colorPalette}.contrast`
                              : "transparent"
                          }
                          transition={"background-color 150ms, color 150ms"}
                        >
                          <AppIcon
                            icon={CheckIcon}
                            size={"xs"}
                            weight={"bold"}
                          />
                        </Box>
                      </HStack>

                      {/* Top & bottom inward notch outlines aligned at the 88px seam */}
                      <Box
                        pos={"absolute"}
                        top={"-7px"}
                        left={"81px"}
                        boxSize={"14px"}
                        rounded={"full"}
                        bg={"bg.body"}
                        border={"1px solid"}
                        borderColor={
                          isApplied ? `${colorPalette}.solid` : "border.subtle"
                        }
                        pointerEvents={"none"}
                      />

                      <Box
                        pos={"absolute"}
                        bottom={"-7px"}
                        left={"81px"}
                        boxSize={"14px"}
                        rounded={"full"}
                        bg={"bg.body"}
                        border={"1px solid"}
                        borderColor={
                          isApplied ? `${colorPalette}.solid` : "border.subtle"
                        }
                        pointerEvents={"none"}
                      />
                    </HStack>
                  </Button>
                );
              })}
            </VStack>
          )}
        </Modal.Body>

        <Modal.Footer>
          <VStack gap={4} w={"full"}>
            <HStack align={"center"} justify={"space-between"} gap={4} px={4}>
              <P fontSize={"sn"} color={"fg.muted"}>
                {hasApplied
                  ? `${appliedDiscountIds.length} diskon dipilih`
                  : "Total diskon (sebelum pajak)"}
              </P>

              <P
                fontSize={"lg"}
                fontWeight={"semibold"}
                color={hasApplied ? `${colorPalette}.fg` : "fg.default"}
              >
                {hasApplied ? `-${formatIdr(discountTotal)}` : "-"}
              </P>
            </HStack>

            <VStack gap={1} w={"full"}>
              <Button primary onClick={disclosure.close}>
                {"Selesai"}
              </Button>

              <Button
                colorPalette={"neutral"}
                disabled={!hasApplied}
                onClick={handleClearDiscounts}
              >
                {"Reset"}
              </Button>
            </VStack>
          </VStack>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  );
};

const OrderTableModal = () => {
  // Contexts
  const { selectedTableId, selectTable } = useOrderCart();

  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeColorPalette();

  // Hooks
  const disclosure = usePopDisclosure({ modalKey: "order-demo-tables" });

  // States
  const [viewMode, setViewMode] = useState<DemoTableViewMode>("list");

  // Derived Values
  const selectedTable = DEMO_TABLES.find((t) => t.id === selectedTableId);
  const availableCount = DEMO_TABLES.filter((t) => !t.occupied).length;
  const badgeLabel = selectedTable
    ? selectedTable.number
    : String(availableCount);

  // Handlers
  const handleSelectTable = (tableId: string) => {
    selectTable(selectedTableId === tableId ? null : tableId);
  };

  const handleFloorplanSelect = (objectId: string | null) => {
    if (!objectId) return;
    const isKnownTable = DEMO_TABLES.some((t) => t.id === objectId);
    if (!isKnownTable) return;
    selectTable(objectId);
  };

  return (
    <Modal.Root
      modalKey={disclosure.modalKey}
      opened={disclosure.isOpen}
      open={disclosure.open}
      close={disclosure.close}
      size={"xl"}
    >
      <Modal.Trigger>
        <Button
          flex={1}
          variant={"outline"}
          colorPalette={"neutral"}
          justifyContent={"space-between"}
        >
          <HStack align={"center"} gap={1}>
            <AppIcon icon={TableIcon} size={"sm"} />

            <span>{"Table"}</span>
          </HStack>

          <Badge
            colorPalette={selectedTable ? colorPalette : "neutral"}
            variant={"subtle"}
          >
            {badgeLabel}
          </Badge>
        </Button>
      </Modal.Trigger>

      <Modal.Content>
        <Modal.Header>
          <Modal.Title textAlign={"left"}>{"Pilih Meja"}</Modal.Title>

          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body p={4}>
          <VStack gap={4} w={"full"}>
            <SegmentGroupInput
              w={"full"}
              flexItem={true}
              colorPalette={colorPalette}
              options={[
                { value: "list", label: "List", leftIcon: ListIcon },
                {
                  value: "floorplan",
                  label: "Floorplan",
                  leftIcon: MapTrifoldIcon,
                },
              ]}
              value={viewMode}
              onValueChange={(details) => {
                if (details.value) {
                  setViewMode(details.value as DemoTableViewMode);
                }
              }}
            />

            {viewMode === "list" && (
              <SimpleGrid columns={[2, 3, 4]} gap={3} w={"full"}>
                {DEMO_TABLES.map((table) => {
                  const isSelected = selectedTableId === table.id;

                  return (
                    <Button
                      key={table.id}
                      variant={"outline"}
                      colorPalette={"neutral"}
                      clicky={false}
                      h={"auto"}
                      w={"full"}
                      p={3}
                      rounded={radii.component}
                      borderColor={
                        isSelected ? "border.emphasized" : "border.subtle"
                      }
                      bg={isSelected ? "bg.subtle" : "bg.body"}
                      textAlign={"left"}
                      fontWeight={"normal"}
                      onClick={() => handleSelectTable(table.id)}
                    >
                      <VStack gap={2} w={"full"}>
                        <HStack justify={"space-between"} align={"center"}>
                          <P fontSize={"md"} fontWeight={"semibold"}>
                            {table.number}
                          </P>

                          {isSelected && (
                            <AppIcon icon={CheckIcon} size={"sm"} />
                          )}
                        </HStack>

                        <P fontSize={"xs"} color={"fg.muted"}>
                          {`${table.zone} · ${table.capacity} kursi`}
                        </P>

                        <Box alignSelf={"start"}>
                          <Badge
                            colorPalette={table.occupied ? "orange" : "neutral"}
                            variant={"subtle"}
                          >
                            {table.occupied ? "Occupied" : "Available"}
                          </Badge>
                        </Box>
                      </VStack>
                    </Button>
                  );
                })}
              </SimpleGrid>
            )}

            {viewMode === "floorplan" && (
              <Box w={"full"}>
                <Floorplan
                  defaultFloors={DEMO_CAFE_FLOORS}
                  defaultObjects={DEMO_CAFE_OBJECTS}
                  default3DConfig={{ cameraPreset: "top" }}
                  selectedObjectId={selectedTableId}
                  onSelectedObjectChange={handleFloorplanSelect}
                  readOnly={true}
                  height={"420px"}
                />
              </Box>
            )}
          </VStack>
        </Modal.Body>

        <Modal.Footer>
          <HStack justify={"space-between"} align={"center"} w={"full"} gap={3}>
            <P fontSize={"sm"} color={"fg.muted"}>
              {selectedTable
                ? `Tujuan antar: Meja ${selectedTable.number}`
                : "Belum memilih meja tujuan"}
            </P>

            <HStack gap={2}>
              {selectedTable && (
                <Button
                  variant={"outline"}
                  colorPalette={"neutral"}
                  onClick={() => selectTable(null)}
                >
                  {"Kosongkan"}
                </Button>
              )}

              <Button primary={true} onClick={disclosure.close}>
                {"Selesai"}
              </Button>
            </HStack>
          </HStack>
        </Modal.Footer>
      </Modal.Content>
    </Modal.Root>
  );
};

// -------------------------------------------------------------------------------------

const OrderDetailToggleButton = () => {
  // Contexts
  const { items } = useOrderCart();
  const { isOpen, open, close } = useContextPanel();

  // Derived Values
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);

  // Handlers
  const handleClick = () => {
    if (isOpen) {
      close();
      return;
    }
    open(<OrderDetailContent />);
  };

  return (
    <Button variant={"outline"} borderColor={"an1"} onClick={handleClick}>
      <AppIcon
        icon={ShoppingCartIcon}
        size={"sm"}
        weight={isOpen ? "fill" : "regular"}
      />

      <span>{"Order detail"}</span>

      <Badge ml={2} bg={"bg.body"}>
        {totalQty}
      </Badge>
    </Button>
  );
};

const OrderDetailContent = () => {
  // Contexts
  const { items, appliedDiscountIds } = useOrderCart();

  // Stores
  const radii = useThemeRadii();

  // States
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);

  // Derived Values
  const groupedItems = useMemo(() => groupCartItemsByMenu(items), [items]);
  const totalQty = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountTotal = calculateDiscountTotal(subtotal, appliedDiscountIds);
  const taxableAmount = Math.max(0, subtotal - discountTotal);
  const tax = taxableAmount * 0.1;
  const totalPayment = taxableAmount + tax;

  return (
    <VStack flex={1} overflowY={"auto"} bg={"bg.body"}>
      <ContextPanel.Header>
        <HStack align={"center"} gap={2}>
          <Heading size={"sm"}>{"Order detail"}</Heading>

          <Badge colorPalette={"neutral"} variant={"subtle"}>
            {totalQty}
          </Badge>
        </HStack>
      </ContextPanel.Header>

      <ContextPanel.Body>
        {isEmptyArray(groupedItems) && (
          <VStack
            align={"center"}
            justify={"center"}
            gap={2}
            py={12}
            color={"fg.subtle"}
          >
            <AppIcon icon={ShoppingBagIcon} boxSize={8} />

            <P fontSize={"sm"}>{"Belum ada item pesanan"}</P>
          </VStack>
        )}

        {!isEmptyArray(groupedItems) && (
          <VStack w={"full"}>
            {groupedItems.map((group, index) => (
              <OrderCartMenuGroupRow
                key={group.menuId}
                group={group}
                showDivider={index < groupedItems.length - 1}
              />
            ))}
          </VStack>
        )}
      </ContextPanel.Body>

      <ContextPanel.Footer flexDir={"column"} gap={3} bg={"bg.body"}>
        <HStack gap={2} w={"full"}>
          <OrderTableModal />

          <OrderDiscountModal
            subtotal={subtotal}
            discountTotal={discountTotal}
          />
        </HStack>

        <Collapsible.Root
          opened={isSummaryExpanded}
          onOpenChange={(details) => setIsSummaryExpanded(details.open)}
          w={"full"}
          bg={"bg.subtle"}
          rounded={radii.component}
        >
          <Collapsible.Content>
            <VStack
              gap={2}
              p={4}
              // borderBottom={"1px solid"}
              borderColor={"border.subtle"}
            >
              <HStack justify={"space-between"} fontSize={"sm"}>
                <P color={"fg.muted"}>{"Total item"}</P>

                <P fontWeight={"medium"}>{totalQty}</P>
              </HStack>

              <HStack justify={"space-between"} fontSize={"sm"}>
                <P color={"fg.muted"}>{"Subtotal"}</P>

                <P fontWeight={"medium"}>{formatIdr(subtotal)}</P>
              </HStack>

              <HStack justify={"space-between"} fontSize={"sm"}>
                <P color={"fg.muted"}>{"Discount"}</P>

                <P fontWeight={"medium"}>
                  {discountTotal > 0 ? `-${formatIdr(discountTotal)}` : "-"}
                </P>
              </HStack>

              <HStack justify={"space-between"} fontSize={"sm"}>
                <P color={"fg.muted"}>{"Tax (10%)"}</P>

                <P fontWeight={"medium"}>{formatIdr(tax)}</P>
              </HStack>
            </VStack>
          </Collapsible.Content>

          <Collapsible.Trigger
            p={0}
            px={4}
            _hover={{
              bg: "bg.muted",
            }}
            _open={{
              bg: "bg.subtle",
            }}
          >
            <Button
              clicky={false}
              w={"full"}
              h={"48px"}
              fontWeight={"normal"}
              justifyContent={"space-between"}
              cursor={"pointer"}
            >
              <HStack align={"center"} gap={2} minW={0}>
                <P fontWeight={"semibold"}>{"Total Payment"}</P>

                <P color={"fg.muted"}>{`(${totalQty} item)`}</P>
              </HStack>

              <P fontWeight={"semibold"}>{formatIdr(totalPayment)}</P>
            </Button>
          </Collapsible.Trigger>
        </Collapsible.Root>

        <Button
          primary
          size={"xl"}
          w={"full"}
          justifyContent={"space-between"}
          disabled={isEmptyArray(items)}
        >
          <P fontWeight={"semibold"}>{"Continue Payment"}</P>

          <P fontWeight={"semibold"}>{formatIdr(totalPayment)}</P>
        </Button>
      </ContextPanel.Footer>
    </VStack>
  );
};

// -------------------------------------------------------------------------------------

const OrderCardAddButton = (props: { item: DemoOrderItem }) => {
  // Props
  const { item } = props;

  // Stores
  const radii = useThemeRadii();

  // Contexts
  const { addItem } = useOrderCart();

  // Handlers
  const handleClick = () => {
    addItem(item);
  };

  return (
    <IconButton
      variant={"solid"}
      rounded={radii.component}
      aria-label={`Tambah ${item.name}`}
      onClick={handleClick}
    >
      <AppIcon icon={PlusIcon} size={"sm"} />
    </IconButton>
  );
};

const OrderMenuGrid = (props: {
  items: DemoOrderItem[];
  closedCols: number;
  colWidth: number;
  canPushOneColumn: boolean;
}) => {
  // Props
  const { items, closedCols, colWidth, canPushOneColumn } = props;

  // Contexts
  const { isOpen } = useContextPanel();

  // Stores
  const radii = useThemeRadii();

  // Derived Values — lock column width so cards never shrink/expand mid-transition
  const targetCols =
    canPushOneColumn && isOpen ? Math.max(1, closedCols - 1) : closedCols;
  const hasFixedTrack = canPushOneColumn && colWidth > 0;
  const gridTemplateColumns = hasFixedTrack
    ? `repeat(${targetCols}, ${colWidth}px)`
    : `repeat(auto-fill, minmax(${ORDER_GRID_MIN_CARD_WIDTH_PX}px, 1fr))`;
  const layoutKey = useMemo(
    () => `${targetCols}:${items.map((item) => item.id).join(",")}`,
    [targetCols, items],
  );

  // Hooks
  const { ref: gridRef } = useFlipLayout<HTMLDivElement>({ layoutKey });

  return (
    <Grid
      ref={gridRef}
      pos={"relative"}
      gap={3}
      w={hasFixedTrack ? undefined : "full"}
      flexShrink={hasFixedTrack ? 0 : undefined}
      templateColumns={gridTemplateColumns}
    >
      {items.map((item) => (
        <HStack
          key={item.id}
          data-flip-id={item.id}
          overflow={"clip"}
          h={"156px"}
          justify={"space-between"}
          gap={3}
          bg={"bg.body"}
          border={"1px solid"}
          borderColor={"border.subtle"}
          rounded={radii.container}
        >
          <VStack justify={"space-between"} flex={1} gap={3} minW={0} p={3}>
            <VStack gap={2}>
              <P fontSize={"xl"} fontWeight={"semibold"} lineClamp={2}>
                {item.name}
              </P>

              <HStack gap={2} color={"fg.subtle"}>
                <AppIcon icon={SnowflakeIcon} size={"sm"} />

                <AppIcon icon={FlameIcon} size={"sm"} />
              </HStack>
            </VStack>

            <HStack justify={"space-between"} align={"center"} gap={2}>
              <OrderCardAddButton item={item} />

              <P fontSize={"lg"} fontWeight={"semibold"} color={"fg.muted"}>
                {formatIdr(item.price)}
              </P>
            </HStack>
          </VStack>

          <Box
            w={"40%"}
            h={"full"}
            flexShrink={0}
            bg={item.tint}
            display={"flex"}
            alignItems={"center"}
            justifyContent={"center"}
            rounded={radii.container}
          >
            <AppIcon
              icon={CoffeeIcon}
              boxSize={8}
              color={"whiteAlpha.800"}
              weight={"fill"}
            />
          </Box>
        </HStack>
      ))}
    </Grid>
  );
};

export const CommonShellAppContentDemo = () => {
  // Hooks
  const {
    rowRef,
    scrollRef,
    variant: panelVariant,
    maxW: panelMaxW,
    closedCols,
    colWidth,
    canPushOneColumn,
  } = usePanelColumnLayout<HTMLDivElement, HTMLDivElement>({
    minCardWidth: ORDER_GRID_MIN_CARD_WIDTH_PX,
    gap: ORDER_GRID_GAP_PX,
    paddingX: ORDER_GRID_PADDING_X_PX,
  });

  // States
  const [activeCategory, setActiveCategory] = useState("all");
  const [cartItems, setCartItems] = useState<DemoCartItem[]>(DEMO_INITIAL_CART);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [appliedDiscountIds, setAppliedDiscountIds] = useState<string[]>([]);

  // Handlers
  const addItem = useCallback((item: DemoOrderItem) => {
    const lineId = buildLineId(item);

    setCartItems((prev) => {
      const existing = prev.find((entry) => entry.lineId === lineId);
      if (existing) {
        return prev.map((entry) =>
          entry.lineId === lineId ? { ...entry, qty: entry.qty + 1 } : entry,
        );
      }
      return [...prev, { ...item, lineId, qty: 1 }];
    });
  }, []);

  const updateQty = useCallback((lineId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((entry) =>
          entry.lineId === lineId
            ? { ...entry, qty: entry.qty + delta }
            : entry,
        )
        .filter((entry) => entry.qty > 0),
    );
  }, []);

  const selectTable = useCallback((tableId: string | null) => {
    setSelectedTableId(tableId);
  }, []);

  const toggleDiscount = useCallback((discountId: string) => {
    setAppliedDiscountIds((prev) =>
      prev.includes(discountId)
        ? prev.filter((id) => id !== discountId)
        : [...prev, discountId],
    );
  }, []);

  // Derived Values
  const visibleItems =
    activeCategory === "all"
      ? DEMO_ORDER_ITEMS
      : DEMO_ORDER_ITEMS.filter((item) => item.category === activeCategory);

  const cartContextValue = useMemo<DemoOrderCartContextValue>(
    () => ({
      items: cartItems,
      selectedTableId,
      appliedDiscountIds,
      addItem,
      updateQty,
      selectTable,
      toggleDiscount,
    }),
    [
      cartItems,
      selectedTableId,
      appliedDiscountIds,
      addItem,
      updateQty,
      selectTable,
      toggleDiscount,
    ],
  );

  return (
    <OrderCartContext.Provider value={cartContextValue}>
      <ContextPanel.Root
        variant={panelVariant}
        maxW={panelMaxW}
        defaultOpen={true}
        defaultContent={<OrderDetailContent />}
      >
        <HStack ref={rowRef} pos={"relative"} h={"full"} overflow={"hidden"}>
          <VStack
            ref={scrollRef}
            gap={2}
            py={4}
            flex={1}
            minW={0}
            minH={0}
            overflowY={"auto"}
          >
            <HStack
              flexShrink={0}
              wrap={"wrap"}
              align={"center"}
              justify={"space-between"}
              gap={3}
              w={"full"}
              minH={"headerH"}
              px={6}
            >
              <Heading fontSize={"3xl"}>{"Order"}</Heading>

              <OrderDetailToggleButton />
            </HStack>

            <VStack gap={2} px={6} overflowX={"clip"}>
              <HStack gap={1} flexWrap={"wrap"} align={"center"}>
                {DEMO_ORDER_CATEGORIES.map((cat) => {
                  const isSelected = activeCategory === cat.key;

                  return (
                    <Button
                      key={cat.key}
                      size={"sm"}
                      variant={isSelected ? "subtle" : "ghost"}
                      bg={isSelected ? "bg.bodyAlpha" : ""}
                      onClick={() => setActiveCategory(cat.key)}
                      pr={2}
                    >
                      {cat.label}

                      <Badge bg={"bg.body"}>{cat.count}</Badge>
                    </Button>
                  );
                })}
              </HStack>

              <OrderMenuGrid
                items={visibleItems}
                closedCols={closedCols}
                colWidth={colWidth}
                canPushOneColumn={canPushOneColumn}
              />
            </VStack>
          </VStack>

          <ContextPanel.Content />
        </HStack>
      </ContextPanel.Root>
    </OrderCartContext.Provider>
  );
};
