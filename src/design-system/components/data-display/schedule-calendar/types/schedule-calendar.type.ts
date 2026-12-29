// src/design-system/components/data-display/schedule-calendar/types/schedule-calendar.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";

export type ScheduleCalendarView = "month" | "agenda";

export type ScheduleCalendarEvent = {
  id: string;
  title: string;
  date: Date | string;
  endDate?: Date | string;
  startTime?: string;
  endTime?: string;
  description?: string;
  colorPalette?: string;
  meta?: string;
};

export type ScheduleCalendarProps = Omit<StackProps, "onChange"> & {
  events?: ScheduleCalendarEvent[];
  date?: Date;
  onDateChange?: (date: Date) => void;
  view?: ScheduleCalendarView;
  defaultView?: ScheduleCalendarView;
  onViewChange?: (view: ScheduleCalendarView) => void;
  weekStartsOn?: 0 | 1;
  onEventClick?: (event: ScheduleCalendarEvent) => void;
  onMoreClick?: (date: Date, events: ScheduleCalendarEvent[]) => void;
  onSlotClick?: (date: Date) => void;
  maxEventsPerCell?: number;
  isLoading?: boolean;
};
