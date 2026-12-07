// src/design-system/components/data-display/schedule-calendar/schedule-calendar.tsx

import { Button, IconButton } from "@/design-system/components/button/button/button";
import type {
  ScheduleCalendarEvent,
  ScheduleCalendarProps,
} from "@/design-system/components/data-display/schedule-calendar/schedule-calendar.type";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { Box } from "@/design-system/components/layout/box/box";
import { HStack, VStack } from "@/design-system/components/layout/flex-box/flex-box";
import { SimpleGrid } from "@/design-system/components/layout/grid/grid";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import {
  CaretLeftIcon as ChevronLeftIcon,
  CaretRightIcon as ChevronRightIcon,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";

const WEEK_DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function toDateKey(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export const ScheduleCalendar = (props: ScheduleCalendarProps) => {
  // Props
  const {
    events = [],
    date: controlledDate,
    onDateChange,
    onEventClick,
    onSlotClick,
    maxEventsPerCell = 3,
    ...restProps
  } = props;

  // States
  const [internalDate, setInternalDate] = useState(() => new Date());

  // Derived Values
  const activeDate = controlledDate ?? internalDate;
  const year = activeDate.getFullYear();
  const month = activeDate.getMonth();
  const todayKey = toDateKey(new Date());

  const eventsByDate = useMemo(() => {
    const map = new Map<string, ScheduleCalendarEvent[]>();
    for (const event of events) {
      const key = toDateKey(event.date);
      const list = map.get(key) ?? [];
      list.push(event);
      map.set(key, list);
    }
    return map;
  }, [events]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const startDate = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 42 }, (_, idx) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + idx);
      return d;
    });
  }, [year, month]);

  // Handlers
  const updateDate = (next: Date) => {
    if (!controlledDate) setInternalDate(next);
    onDateChange?.(next);
  };

  const monthLabel = activeDate.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  return (
    <VStack
      w={"full"}
      gap={3}
      bg={"bg.body"}
      border={"1px solid"}
      borderColor={"border.subtle"}
      rounded={"lg"}
      p={4}
      {...restProps}
    >
      <HStack justify={"space-between"} align={"center"} w={"full"}>
        <Heading size={"md"} textTransform={"capitalize"}>
          {monthLabel}
        </Heading>

        <HStack gap={1}>
          <Button
            size={"xs"}
            variant={"outline"}
            onClick={() => updateDate(new Date())}
          >
            {"Hari ini"}
          </Button>
          <IconButton
            size={"xs"}
            variant={"outline"}
            aria-label={"Previous month"}
            tooltip={"Bulan sebelumnya"}
            onClick={() => updateDate(new Date(year, month - 1, 1))}
          >
            <AppIcon icon={ChevronLeftIcon} />
          </IconButton>
          <IconButton
            size={"xs"}
            variant={"outline"}
            aria-label={"Next month"}
            tooltip={"Bulan berikutnya"}
            onClick={() => updateDate(new Date(year, month + 1, 1))}
          >
            <AppIcon icon={ChevronRightIcon} />
          </IconButton>
        </HStack>
      </HStack>

      <SimpleGrid columns={7} gap={1} w={"full"}>
        {WEEK_DAYS.map((day) => (
          <Box key={day} py={1} textAlign={"center"}>
            <P fontSize={"xs"} fontWeight={"semibold"} color={"fg.subtle"}>
              {day}
            </P>
          </Box>
        ))}

        {calendarDays.map((dayDate) => {
          const key = toDateKey(dayDate);
          const isCurrentMonth = dayDate.getMonth() === month;
          const isToday = key === todayKey;
          const dayEvents = eventsByDate.get(key) ?? [];
          const visibleEvents = dayEvents.slice(0, maxEventsPerCell);
          const overflowCount = dayEvents.length - visibleEvents.length;

          return (
            <VStack
              key={key}
              minH={"88px"}
              p={1.5}
              gap={1}
              border={"1px solid"}
              borderColor={isToday ? "border.emphasized" : "border.subtle"}
              rounded={"md"}
              bg={isCurrentMonth ? "bg.body" : "bg.subtle"}
              opacity={isCurrentMonth ? 1 : 0.55}
              cursor={onSlotClick ? "pointer" : "default"}
              onClick={() => onSlotClick?.(dayDate)}
            >
              <P
                fontSize={"xs"}
                fontWeight={isToday ? "bold" : "medium"}
                color={isToday ? "blue.500" : "fg"}
              >
                {dayDate.getDate()}
              </P>

              {visibleEvents.map((ev) => (
                <Badge
                  key={ev.id}
                  size={"xs"}
                  colorPalette={ev.colorPalette ?? "blue"}
                  variant={"subtle"}
                  w={"full"}
                  justifyContent={"start"}
                  cursor={onEventClick ? "pointer" : undefined}
                  onClick={(e) => {
                    if (!onEventClick) return;
                    e.stopPropagation();
                    onEventClick(ev);
                  }}
                >
                  <P fontSize={"xs"} lineClamp={1}>
                    {ev.title}
                  </P>
                </Badge>
              ))}

              {overflowCount > 0 && (
                <P fontSize={"xs"} color={"fg.subtle"}>
                  {`+${overflowCount} lainnya`}
                </P>
              )}
            </VStack>
          );
        })}
      </SimpleGrid>
    </VStack>
  );
};

