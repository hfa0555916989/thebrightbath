import { APP_TIMEZONE } from "@/lib/time";

const pad = (n: number) => String(n).padStart(2, "0");

/** PHP number_format($n, 2) */
export function money(value: number): string {
  const [whole, fraction] = (Math.round((value + Number.EPSILON) * 100) / 100).toFixed(2).split(".");
  return `${whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${fraction}`;
}

/** "YYYY-MM-DD" → "Y/m/d", "d/m/Y" or "Y-m-d" */
export function dateText(date: string, format: "Y/m/d" | "d/m/Y" | "Y-m-d"): string {
  const [y, m, d] = date.split("-");
  return format === "Y/m/d" ? `${y}/${m}/${d}` : format === "d/m/Y" ? `${d}/${m}/${y}` : `${y}-${m}-${d}`;
}

/** "10:00:00" → "10:00" */
export const hm = (time: string): string => time.slice(0, 5);

/** "14:30:00" → "02:30 PM" (PHP date('h:i A')) */
export function hm12(time: string): string {
  const [h, m] = time.split(":").map(Number) as [number, number];
  return `${pad(h % 12 === 0 ? 12 : h % 12)}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
}

/** Booking::formatted_time */
export const timeRange = (start: string, end: string): string => `${hm12(start)} - ${hm12(end)}`;

/** Carbon translatedFormat('l j F Y') in Arabic with Latin digits: "السبت 10 أكتوبر 2026" */
export function longArabicDate(instant: Date): string {
  const parts = new Intl.DateTimeFormat("ar", { timeZone: APP_TIMEZONE, calendar: "gregory", numberingSystem: "latn", weekday: "long", day: "numeric", month: "long", year: "numeric" }).formatToParts(instant);
  const get = (type: string) => parts.find((x) => x.type === type)!.value;
  return `${get("weekday")} ${get("day")} ${get("month")} ${get("year")}`;
}
