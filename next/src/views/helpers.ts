/** Small pure helpers used by the page templates (ported from Blade/PHP helpers). */

/** PHP number_format(): thousands separator "," and "." decimals. */
export function numberFormat(value: number | string | null | undefined, decimals = 0, decPoint = ".", thousands = ","): string {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return "0";
  const [int = "0", frac = ""] = Math.abs(n).toFixed(decimals).split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);
  return `${n < 0 ? "-" : ""}${grouped}${frac ? decPoint + frac : ""}`;
}

/** Inline `style="a:b; c:d"` → React style object. */
export function cssObject(css: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const declaration of css.split(";")) {
    const index = declaration.indexOf(":");
    if (index < 0) continue;
    const name = declaration.slice(0, index).trim();
    const value = declaration.slice(index + 1).trim();
    if (!name || !value) continue;
    const key = name.startsWith("--") ? name : name.replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase());
    out[key] = value;
  }
  return out;
}

/** Public URL of an uploaded file; external URLs pass through (Laravel's storage_asset). */
export function storageAsset(path: string | null | undefined): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return "/" + path.replace(/^\/+/, "");
}

/** Laravel's site_image(): admin-set image or the default shipped in public/. */
export function siteImageOf(settings: Record<string, string>, key: string, fallback: string): string {
  const path = settings[key];
  return path ? storageAsset(path) : "/" + fallback.replace(/^\/+/, "");
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

/** `str_replace($word, '<span class=…>$word</span>', e($text))` — the highlighted hero title. */
export function highlightWord(text: string, word: string, className = "text-brand-gold"): string {
  const safe = escapeHtml(text);
  return word ? safe.split(word).join(`<span class="${className}">${word}</span>`) : safe;
}

/** Laravel's Str::limit(): cut at $limit characters and add "...". */
export function strLimit(value: string | null | undefined, limit = 100, end = "..."): string {
  const text = value ?? "";
  return text.length <= limit ? text : text.slice(0, limit).trimEnd() + end;
}

const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
const EN_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
const pad = (n: number): string => String(n).padStart(2, "0");

/**
 * A wall-clock date/time with PHP/Carbon's `format()` — what the templates call on
 * `$booking->booking_date`, `Carbon::parse(...)`, `now()`. Instants are shown in `timeZone`.
 */
export class PhpDate {
  /** the wall-clock fields, stored as if they were UTC */
  private readonly wall: Date;

  constructor(input: string | Date | undefined = undefined, timeZone = process.env.APP_TIMEZONE ?? "Asia/Riyadh") {
    if (input instanceof Date || input === undefined) {
      const instant = input ?? new Date();
      const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(instant);
      const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
      this.wall = new Date(Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")));
    } else if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(input)) {
      const [h = 0, m = 0, s = 0] = input.split(":").map(Number);
      this.wall = new Date(Date.UTC(1970, 0, 1, h, m, s));
    } else {
      const [date = "", time = "00:00:00"] = input.trim().split(/[ T]/);
      const [y = 1970, mo = 1, d = 1] = date.split("-").map(Number);
      const [h = 0, mi = 0, s = 0] = time.split(":").map((x) => parseInt(x, 10));
      this.wall = new Date(Date.UTC(y, mo - 1, d, h, mi, s));
    }
  }

  format(pattern: string): string {
    const w = this.wall;
    const h24 = w.getUTCHours();
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const map: Record<string, string> = {
      d: pad(w.getUTCDate()),
      j: String(w.getUTCDate()),
      m: pad(w.getUTCMonth() + 1),
      n: String(w.getUTCMonth() + 1),
      Y: String(w.getUTCFullYear()),
      y: String(w.getUTCFullYear()).slice(-2),
      M: EN_MONTHS[w.getUTCMonth()]!.slice(0, 3),
      F: EN_MONTHS[w.getUTCMonth()]!,
      D: EN_DAYS[w.getUTCDay()]!.slice(0, 3),
      l: EN_DAYS[w.getUTCDay()]!,
      H: pad(h24),
      G: String(h24),
      h: pad(h12),
      g: String(h12),
      i: pad(w.getUTCMinutes()),
      s: pad(w.getUTCSeconds()),
      A: h24 < 12 ? "AM" : "PM",
      a: h24 < 12 ? "am" : "pm",
    };
    let out = "";
    for (let i = 0; i < pattern.length; i++) {
      const c = pattern[i]!;
      if (c === "\\") out += pattern[++i] ?? "";
      else out += map[c] ?? c;
    }
    return out;
  }

  toString(): string {
    return this.format("Y-m-d H:i:s");
  }
}

/** Carbon::parse($x) and now() */
export const carbon = (input?: string | Date | null): PhpDate => new PhpDate(input ?? undefined);
/** strtotime() + date(): the templates only use them to reformat a time column */
export const strtotime = (input: string): PhpDate => new PhpDate(input);
export const date = (pattern: string, value: PhpDate): string => value.format(pattern);

/** PHP date('h:i A', strtotime($time)) for a time column */
export const twelveHourOf = (time: string): string => new PhpDate(time).format("h:i A");

/** `mb_substr($s, 0, 1)`: the first character (not the first UTF-16 unit). */
export const firstChar = (value: string | null | undefined): string => [...(value ?? "")][0] ?? "";

/** `Carbon::parse($time)->format('H:i')` for "HH:MM[:SS]" values. */
export const clock = (time: string): string => new PhpDate(time).format("H:i");

const AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
/** now()->locale('ar')->translatedFormat('l') */
export const arabicWeekday = (instant: Date): string => AR_DAYS[new Date(`${new PhpDate(instant).format("Y-m-d")}T00:00:00Z`).getUTCDay()] ?? "";

/** PHP urlencode(): spaces become "+", everything but [A-Za-z0-9_.-] is percent-encoded */
export const phpUrlencode = (value: string): string =>
  encodeURIComponent(value).replace(/[!'()*~]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g, "+");

/** request()->routeIs('admin.assessments*'): `*` matches any run of characters */
export const routeIs = (current: string, ...patterns: string[]): boolean =>
  patterns.some((p) => new RegExp("^" + p.split("*").map((x) => x.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$").test(current));

/** preg_replace('/[^0-9]/', '', $phone) — for wa.me links. */
export const digits = (value: string | null | undefined): string => (value ?? "").replace(/[^0-9]/g, "");
