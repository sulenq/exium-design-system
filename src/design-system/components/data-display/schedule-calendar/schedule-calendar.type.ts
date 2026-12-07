// src/design-system/components/data-display/schedule-calendar/schedule-calendar.type.ts

import type { StackProps } from "@/design-system/components/layout/flex-box/flex-box.type";

export type ScheduleCalendarEvent = {
  id: string;
  title: string;
  date: Date | string;
  colorPalette?: string;
  meta?: string;
};

export type ScheduleCalendarProps = Omit<StackProps, "onChange"> & {
  events?: ScheduleCalendarEvent[];
  date?: Date;
  onDateChange?: (date: Date) => void;
  onEventClick?: (event: ScheduleCalendarEvent) => void;
  onSlotClick?: (date: Date) => void;
  maxEventsPerCell?: number;
};

