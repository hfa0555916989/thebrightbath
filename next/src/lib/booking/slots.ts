import { addMinutes, APP_TIMEZONE, dateInZone, zonedDateTime } from "@/lib/time";

export interface ScheduleWindow {
  dayOfWeek: number;
  /** "HH:MM" or "HH:MM:SS" */
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface BookedSlot {
  bookingDate: string;
  startTime: string;
}

export interface SlotDay {
  date: string;
  day_name: string;
  formatted_date: string;
  slots: { start: string; end: string; formatted: string }[];
}

export const SLOT_MINUTES = 30;
/** A slot today must start at least this long from now. */
export const MIN_LEAD_MINUTES = 60;

const ARABIC_DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"] as const;
export const arabicDayName = (dayOfWeek: number): string => ARABIC_DAYS[dayOfWeek] ?? "";

const hhmm = (minutes: number): string => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
const toMinutes = (time: string): number => {
  const [h, m] = time.split(":").map(Number) as [number, number];
  return h * 60 + m;
};

/** PHP date('h:i A'): "09:30 AM" */
export function twelveHour(time: string): string {
  const minutes = toMinutes(time);
  const h = Math.floor(minutes / 60);
  return `${String(h % 12 === 0 ? 12 : h % 12).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** 2026-05-01 + n days, as a date string (calendar arithmetic, no time zone involved). */
const addDays = (date: string, n: number): string => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const weekday = (date: string): number => new Date(`${date}T00:00:00Z`).getUTCDay();

/**
 * The bookable half-hour slots of the next `days` days (ConsultationController::getAvailableSlots):
 * every slot inside an available schedule window, except today's slots that start within the
 * next hour and slots whose start time is already taken by an active booking.
 */
export function availableSlots(schedules: ScheduleWindow[], booked: BookedSlot[], now: Date, days = 30, timeZone: string = APP_TIMEZONE): SlotDay[] {
  const today = dateInZone(now, timeZone);
  const taken = new Set(booked.map((b) => `${b.bookingDate}|${b.startTime.slice(0, 5)}`));
  const result: SlotDay[] = [];

  for (let i = 0; i < days; i++) {
    const date = addDays(today, i);
    const dow = weekday(date);
    const day: SlotDay = { date, day_name: arabicDayName(dow), formatted_date: date.split("-").reverse().join("/"), slots: [] };

    for (const window of schedules.filter((s) => s.isAvailable && s.dayOfWeek === dow)) {
      const end = toMinutes(window.endTime);
      for (let start = toMinutes(window.startTime); start + SLOT_MINUTES <= end; start += SLOT_MINUTES) {
        const slotStart = hhmm(start);
        if (i === 0 && zonedDateTime(date, slotStart, timeZone) < addMinutes(now, MIN_LEAD_MINUTES)) continue;
        if (taken.has(`${date}|${slotStart}`)) continue;
        day.slots.push({ start: slotStart, end: hhmm(start + SLOT_MINUTES), formatted: twelveHour(slotStart) });
      }
    }

    if (day.slots.length > 0) result.push(day);
  }

  return result;
}
