// src/design-system/components/data-display/schedule-calendar/components/schedule-calendar.tsx

"use client";

import {
  Button,
  IconButton,
} from "@/design-system/components/button/button/button";
import type {
  ScheduleCalendarEvent,
  ScheduleCalendarProps,
  ScheduleCalendarView,
} from "@/design-system/components/data-display/schedule-calendar/types/schedule-calendar.type";
import { Skeleton } from "@/design-system/components/feedback/skeleton/skeleton";
import { AppIcon } from "@/design-system/components/icon/app-icon/app-icon";
import { SegmentGroupInput } from "@/design-system/components/input/segment-group/segment-group-input";
import { Box } from "@/design-system/components/layout/box/box";
import {
  HStack,
  VStack,
} from "@/design-system/components/layout/flex-box/flex-box";
import { SimpleGrid } from "@/design-system/components/layout/grid/grid";
import { Separator } from "@/design-system/components/layout/separator/separator";
import {
  ContextPanel,
  useOptionalContextPanel,
} from "@/design-system/components/overlay/context-panel/context-panel";
import { Badge } from "@/design-system/components/typography/badge/badge";
import { Heading } from "@/design-system/components/typography/heading/heading";
import { P } from "@/design-system/components/typography/p/p";
import {
  useThemeColorPalette,
  useThemeRadii,
} from "@/design-system/stores/theme-store";
import { getLocale, t } from "@/shared/libs/i18n";
import { isEmptyArray } from "@/shared/utils/data/array";
import {
  CalendarBlankIcon,
  CaretLeftIcon as ChevronLeftIcon,
  CaretRightIcon as ChevronRightIcon,
  ClockIcon,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";

const WEEK_DAY_KEYS = [
  "schedule_calendar.sun",
  "schedule_calendar.mon",
  "schedule_calendar.tue",
  "schedule_calendar.wed",
  "schedule_calendar.thu",
  "schedule_calendar.fri",
  "schedule_calendar.sat",
] as const;

export const ScheduleCalendar = (props: ScheduleCalendarProps) => {
  // Props
  const {
    events = [],
    date: controlledDate,
    onDateChange,
    view: controlledView,
    defaultView = "month",
    onViewChange,
    weekStartsOn = 1,
    onEventClick,
    onMoreClick,
    onSlotClick,
    maxEventsPerCell = 3,
    isLoading = false,
    ...restProps
  } = props;

  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeColorPalette();

  // Contexts
  const contextPanel = useOptionalContextPanel();

  // States
  const [internalDate, setInternalDate] = useState(() => new Date());
  const [internalView, setInternalView] =
    useState<ScheduleCalendarView>(defaultView);

  // Derived Values
  const activeDate = controlledDate ?? internalDate;
  const activeView = controlledView ?? internalView;
  const year = activeDate.getFullYear();
  const month = activeDate.getMonth();
  const todayKey = toDateKey(new Date());

  const orderedWeekDayKeys = useMemo(() => {
    if (weekStartsOn === 1) {
      return [...WEEK_DAY_KEYS.slice(1), WEEK_DAY_KEYS[0]];
    }
    return [...WEEK_DAY_KEYS];
  }, [weekStartsOn]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, ScheduleCalendarEvent[]>();
    for (const event of events) {
      const start = toLocalDate(event.date);
      const rawEnd = event.endDate ? toLocalDate(event.endDate) : start;
      const end = rawEnd < start ? start : rawEnd;

      const cursor = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate(),
      );
      while (cursor <= end) {
        const key = toDateKey(cursor);
        const list = map.get(key) ?? [];
        list.push(event);
        map.set(key, list);
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    return map;
  }, [events]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1);
    const startOffset = (firstDay.getDay() - weekStartsOn + 7) % 7;
    const startDate = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 42 }, (_, idx) => {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + idx);
      return d;
    });
  }, [year, month, weekStartsOn]);

  const agendaGroups = useMemo(() => {
    const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
    const entries = Array.from(eventsByDate.entries())
      .filter(([key]) => key.startsWith(monthPrefix))
      .sort(([a], [b]) => a.localeCompare(b));

    return entries.map(([key, dayEvents]) => ({
      key,
      date: toLocalDate(key),
      events: dayEvents,
    }));
  }, [eventsByDate, year, month]);

  const monthLabel = activeDate.toLocaleDateString(getLocale(), {
    month: "long",
    year: "numeric",
  });

  // Handlers
  const updateDate = (next: Date) => {
    if (!controlledDate) setInternalDate(next);
    onDateChange?.(next);
  };

  const updateView = (next: ScheduleCalendarView) => {
    if (!controlledView) setInternalView(next);
    onViewChange?.(next);
  };

  const handleOpenEvent = (
    event: ScheduleCalendarEvent,
    pushToStack = false,
  ) => {
    if (onEventClick) {
      onEventClick(event);
      return;
    }
    if (!contextPanel) return;
    const panelContent = <EventDetailPanel event={event} />;
    if (pushToStack) {
      contextPanel.push(panelContent, { maxW: "380px" });
      return;
    }
    contextPanel.open(panelContent, { maxW: "380px" });
  };

  const handleOpenMore = (
    dayDate: Date,
    dayEvents: ScheduleCalendarEvent[],
  ) => {
    if (onMoreClick) {
      onMoreClick(dayDate, dayEvents);
      return;
    }
    contextPanel?.open(
      <DayEventsPanel
        date={dayDate}
        events={dayEvents}
        onSelectEvent={(ev) => handleOpenEvent(ev, true)}
      />,
      { maxW: "380px" },
    );
  };

  if (isLoading) {
    return <Skeleton h={"480px"} w={"full"} rounded={radii.container} />;
  }

  return (
    <VStack
      w={"full"}
      gap={3}
      bg={"bg.body"}
      border={"1px solid"}
      borderColor={"border.subtle"}
      rounded={radii.container}
      p={4}
      {...restProps}
    >
      <HStack
        justify={"space-between"}
        align={"center"}
        w={"full"}
        gap={3}
        flexWrap={"wrap"}
      >
        <Heading size={"md"} textTransform={"capitalize"}>
          {monthLabel}
        </Heading>

        <HStack gap={2} align={"center"} flexWrap={"wrap"}>
          <SegmentGroupInput
            size={"sm"}
            value={activeView}
            onValueChange={(e) => {
              if (e.value) updateView(e.value as ScheduleCalendarView);
            }}
            options={[
              { value: "month", label: t["schedule_calendar.view_month"]() },
              { value: "agenda", label: t["schedule_calendar.view_agenda"]() },
            ]}
          />

          <HStack gap={1}>
            <Button
              size={"xs"}
              variant={"outline"}
              onClick={() => updateDate(new Date())}
            >
              {t["schedule_calendar.today"]()}
            </Button>

            <IconButton
              size={"xs"}
              variant={"outline"}
              aria-label={t["schedule_calendar.prev_month"]()}
              tooltip={t["schedule_calendar.prev_month"]()}
              onClick={() => updateDate(new Date(year, month - 1, 1))}
            >
              <AppIcon icon={ChevronLeftIcon} />
            </IconButton>

            <IconButton
              size={"xs"}
              variant={"outline"}
              aria-label={t["schedule_calendar.next_month"]()}
              tooltip={t["schedule_calendar.next_month"]()}
              onClick={() => updateDate(new Date(year, month + 1, 1))}
            >
              <AppIcon icon={ChevronRightIcon} />
            </IconButton>
          </HStack>
        </HStack>
      </HStack>

      {activeView === "month" && (
        <SimpleGrid columns={7} gap={1} w={"full"}>
          {orderedWeekDayKeys.map((dayKey) => (
            <Box key={dayKey} py={1} textAlign={"center"}>
              <P fontSize={"xs"} fontWeight={"semibold"} color={"fg.subtle"}>
                {t[dayKey]()}
              </P>
            </Box>
          ))}

          {calendarDays.map((dayDate) => {
            const key = toDateKey(dayDate);
            const isCurrentMonth = dayDate.getMonth() === month;
            const isToday = key === todayKey;
            const dayEvents = eventsByDate.get(key) ?? [];
            const hasOverflow = dayEvents.length > maxEventsPerCell;
            const visibleLimit = hasOverflow
              ? Math.max(1, maxEventsPerCell - 1)
              : maxEventsPerCell;
            const visibleEvents = dayEvents.slice(0, visibleLimit);
            const overflowCount = dayEvents.length - visibleEvents.length;
            const canClickEvent = Boolean(onEventClick || contextPanel);
            const canClickMore = Boolean(onMoreClick || contextPanel);
            const canClickSlot = Boolean(
              onSlotClick || (!isEmptyArray(dayEvents) && canClickMore),
            );

            return (
              <VStack
                key={key}
                h={"100px"}
                overflow={"hidden"}
                p={1.5}
                gap={1}
                border={"1px solid"}
                borderColor={isToday ? `${colorPalette}.fg` : "border.subtle"}
                rounded={radii.component}
                bg={isCurrentMonth ? "bg.body" : "bg.subtle"}
                opacity={isCurrentMonth ? 1 : 0.55}
                cursor={canClickSlot ? "pointer" : "default"}
                transition={"background 120ms ease"}
                _hover={
                  canClickSlot
                    ? { bg: isCurrentMonth ? "bg.subtle" : "bg.muted" }
                    : undefined
                }
                onClick={() => {
                  if (onSlotClick) {
                    onSlotClick(dayDate);
                    return;
                  }
                  if (!isEmptyArray(dayEvents) && canClickMore) {
                    handleOpenMore(dayDate, dayEvents);
                  }
                }}
              >
                <P
                  fontSize={"xs"}
                  fontWeight={isToday ? "semibold" : "medium"}
                  color={isToday ? `${colorPalette}.fg` : "fg"}
                >
                  {dayDate.getDate()}
                </P>

                {visibleEvents.map((ev) => (
                  <Badge
                    key={`${ev.id}-${key}`}
                    size={"xs"}
                    colorPalette={ev.colorPalette ?? colorPalette}
                    variant={"subtle"}
                    w={"full"}
                    justifyContent={"start"}
                    cursor={canClickEvent ? "pointer" : undefined}
                    onClick={(e) => {
                      if (!canClickEvent) return;
                      e.stopPropagation();
                      handleOpenEvent(ev);
                    }}
                  >
                    <P fontSize={"xs"} lineClamp={1} w={"fit"} maxW={"full"}>
                      {ev.title}
                    </P>
                  </Badge>
                ))}

                {overflowCount > 0 && (
                  <Box
                    as={"button"}
                    textAlign={"left"}
                    px={1}
                    rounded={radii.component}
                    cursor={canClickMore ? "pointer" : "default"}
                    _hover={canClickMore ? { bg: "bg.muted" } : undefined}
                    onClick={(e) => {
                      if (!canClickMore) return;
                      e.stopPropagation();
                      handleOpenMore(dayDate, dayEvents);
                    }}
                  >
                    <P
                      fontSize={"xs"}
                      fontWeight={"medium"}
                      color={"fg.muted"}
                      lineClamp={1}
                      w={"fit"}
                      maxW={"full"}
                    >
                      {t["common.more_count"]({
                        count: String(overflowCount),
                      })}
                    </P>
                  </Box>
                )}
              </VStack>
            );
          })}
        </SimpleGrid>
      )}

      {activeView === "agenda" && (
        <AgendaView
          groups={agendaGroups}
          onSelectEvent={
            onEventClick || contextPanel ? handleOpenEvent : undefined
          }
        />
      )}
    </VStack>
  );
};

const AgendaView = (props: {
  groups: Array<{ key: string; date: Date; events: ScheduleCalendarEvent[] }>;
  onSelectEvent?: (event: ScheduleCalendarEvent) => void;
}) => {
  // Props
  const { groups, onSelectEvent } = props;

  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeColorPalette();

  if (isEmptyArray(groups)) {
    return (
      <P color={"fg.subtle"} py={8} textAlign={"center"}>
        {t["schedule_calendar.no_events"]()}
      </P>
    );
  }

  return (
    <VStack gap={4} w={"full"}>
      {groups.map((group) => (
        <VStack key={group.key} gap={2} w={"full"}>
          <P fontSize={"sm"} fontWeight={"semibold"} color={"fg.muted"}>
            {formatDisplayDate(group.date)}
          </P>

          <Separator borderColor={"border.subtle"} />

          <VStack gap={1} w={"full"}>
            {group.events.map((ev) => (
              <HStack
                key={`${group.key}-${ev.id}`}
                as={onSelectEvent ? "button" : "div"}
                w={"full"}
                justify={"space-between"}
                align={"center"}
                gap={3}
                px={3}
                py={2}
                textAlign={"left"}
                rounded={radii.component}
                cursor={onSelectEvent ? "pointer" : undefined}
                _hover={onSelectEvent ? { bg: "bg.subtle" } : undefined}
                onClick={onSelectEvent ? () => onSelectEvent(ev) : undefined}
              >
                <VStack flex={1} minW={0} align={"start"} gap={0.5}>
                  <P
                    fontWeight={"medium"}
                    lineClamp={1}
                    w={"fit"}
                    maxW={"full"}
                  >
                    {ev.title}
                  </P>

                  {ev.description && (
                    <P
                      fontSize={"sm"}
                      color={"fg.subtle"}
                      lineClamp={1}
                      w={"fit"}
                      maxW={"full"}
                    >
                      {ev.description}
                    </P>
                  )}
                </VStack>

                <HStack gap={2} align={"center"} flexShrink={0}>
                  <P fontSize={"sm"} color={"fg.subtle"}>
                    {formatEventTimeRange(ev)}
                  </P>

                  {ev.meta && (
                    <Badge
                      variant={"subtle"}
                      colorPalette={ev.colorPalette ?? colorPalette}
                    >
                      {ev.meta}
                    </Badge>
                  )}
                </HStack>
              </HStack>
            ))}
          </VStack>
        </VStack>
      ))}
    </VStack>
  );
};

const EventDetailPanel = (props: { event: ScheduleCalendarEvent }) => {
  // Props
  const { event } = props;

  // Stores
  const colorPalette = useThemeColorPalette();

  return (
    <>
      <ContextPanel.Header>
        <P fontWeight={"semibold"}>{t["schedule_calendar.event_detail"]()}</P>
      </ContextPanel.Header>

      <ContextPanel.Body>
        <VStack gap={4} w={"full"}>
          <VStack gap={2} align={"start"}>
            {event.meta && (
              <Badge
                variant={"subtle"}
                colorPalette={event.colorPalette ?? colorPalette}
              >
                {event.meta}
              </Badge>
            )}

            <Heading size={"md"}>{event.title}</Heading>
          </VStack>

          <Separator borderColor={"border.subtle"} />

          <VStack gap={3}>
            <HStack gap={2} align={"center"}>
              <AppIcon icon={CalendarBlankIcon} color={"fg.subtle"} />

              <VStack gap={0.5}>
                <P fontSize={"xs"} color={"fg.subtle"}>
                  {t["schedule_calendar.date_label"]()}
                </P>

                <P>{formatEventDateRange(event)}</P>
              </VStack>
            </HStack>

            <HStack gap={2} align={"center"}>
              <AppIcon icon={ClockIcon} color={"fg.subtle"} />

              <VStack gap={0.5}>
                <P fontSize={"xs"} color={"fg.subtle"}>
                  {t["schedule_calendar.time_label"]()}
                </P>

                <P>{formatEventTimeRange(event)}</P>
              </VStack>
            </HStack>
          </VStack>

          {event.description && (
            <>
              <Separator borderColor={"border.subtle"} />

              <VStack gap={1}>
                <P fontSize={"xs"} fontWeight={"semibold"} color={"fg.subtle"}>
                  {t["schedule_calendar.description_label"]()}
                </P>

                <P color={"fg.muted"}>{event.description}</P>
              </VStack>
            </>
          )}
        </VStack>
      </ContextPanel.Body>
    </>
  );
};

const DayEventsPanel = (props: {
  date: Date;
  events: ScheduleCalendarEvent[];
  onSelectEvent: (event: ScheduleCalendarEvent) => void;
}) => {
  // Props
  const { date, events, onSelectEvent } = props;

  // Stores
  const radii = useThemeRadii();
  const colorPalette = useThemeColorPalette();

  return (
    <>
      <ContextPanel.Header>
        <P fontWeight={"semibold"}>
          {t["schedule_calendar.events_on_date"]({
            date: formatDisplayDate(date),
          })}
        </P>
      </ContextPanel.Header>

      <ContextPanel.Body>
        <VStack gap={2} w={"full"}>
          {events.map((ev) => (
            <HStack
              key={ev.id}
              as={"button"}
              w={"full"}
              justify={"space-between"}
              align={"center"}
              gap={3}
              px={3}
              py={2.5}
              textAlign={"left"}
              rounded={radii.component}
              cursor={"pointer"}
              border={"1px solid"}
              borderColor={"border.subtle"}
              _hover={{ bg: "bg.subtle" }}
              onClick={() => onSelectEvent(ev)}
            >
              <VStack flex={1} minW={0} align={"start"} gap={0.5}>
                <P fontWeight={"medium"} lineClamp={1} w={"fit"} maxW={"full"}>
                  {ev.title}
                </P>

                <P fontSize={"sm"} color={"fg.subtle"}>
                  {formatEventTimeRange(ev)}
                </P>
              </VStack>

              {ev.meta && (
                <Badge
                  variant={"subtle"}
                  colorPalette={ev.colorPalette ?? colorPalette}
                  flexShrink={0}
                >
                  {ev.meta}
                </Badge>
              )}
            </HStack>
          ))}
        </VStack>
      </ContextPanel.Body>
    </>
  );
};

function toLocalDate(input: Date | string): Date {
  if (input instanceof Date) {
    return new Date(input.getFullYear(), input.getMonth(), input.getDate());
  }
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(input);
  if (dateOnlyMatch) {
    return new Date(
      Number(dateOnlyMatch[1]),
      Number(dateOnlyMatch[2]) - 1,
      Number(dateOnlyMatch[3]),
    );
  }
  const parsed = new Date(input);
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

function toDateKey(d: Date | string): string {
  const date = toLocalDate(d);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString(getLocale(), {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatEventDateRange(event: ScheduleCalendarEvent): string {
  const start = toLocalDate(event.date);
  if (!event.endDate) return formatDisplayDate(start);
  const end = toLocalDate(event.endDate);
  if (toDateKey(start) === toDateKey(end)) return formatDisplayDate(start);
  return `${formatDisplayDate(start)} – ${formatDisplayDate(end)}`;
}

function formatEventTimeRange(event: ScheduleCalendarEvent): string {
  if (!event.startTime && !event.endTime) {
    return t["schedule_calendar.all_day"]();
  }
  if (event.startTime && event.endTime) {
    return `${event.startTime} – ${event.endTime}`;
  }
  return event.startTime ?? event.endTime ?? t["schedule_calendar.all_day"]();
}
