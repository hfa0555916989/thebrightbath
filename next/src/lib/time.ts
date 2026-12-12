/** Time zone of the business (Laravel: config('app.timezone'), default Asia/Riyadh). */
export const APP_TIMEZONE = process.env.APP_TIMEZONE ?? "Asia/Riyadh";

const MINUTE = 60_000;

/** Offset of `timeZone` from UTC at the given instant, in minutes. */
function offsetMinutes(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - Math.floor(instant.getTime() / 1000) * 1000) / MINUTE);
}

/**
 * The instant for a wall-clock date ("YYYY-MM-DD") and time ("HH:MM" or "HH:MM:SS")
 * in `timeZone` — the equivalent of Carbon::parse("$date $time", tz).
 */
export function zonedDateTime(date: string, time: string, timeZone: string = APP_TIMEZONE): Date {
  const [y, mo, d] = date.split("-").map(Number) as [number, number, number];
  const [h, mi, s] = time.split(":").map(Number) as [number, number, number?];
  const wallAsUtc = Date.UTC(y, mo - 1, d, h, mi, s ?? 0);
  // Two passes handle zones whose offset changes (DST) around the wall time.
  let instant = new Date(wallAsUtc - offsetMinutes(new Date(wallAsUtc), timeZone) * MINUTE);
  instant = new Date(wallAsUtc - offsetMinutes(instant, timeZone) * MINUTE);
  return instant;
}

export const addMinutes = (date: Date, minutes: number): Date => new Date(date.getTime() + minutes * MINUTE);

export const minutesBetween = (from: Date, to: Date): number => (to.getTime() - from.getTime()) / MINUTE;

/** "YYYY-MM-DD" of an instant as seen in `timeZone` (Carbon: toDateString()). */
export function dateInZone(instant: Date, timeZone: string = APP_TIMEZONE): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(instant);
}
