/**
 * iCalendar (.ics, RFC 5545) invitation for a booked session, so client and
 * consultant can add it to Google/Apple/Outlook calendars in one tap.
 * Port of App\Support\BookingCalendar.
 */

export interface IcsInput {
  bookingId: number | string;
  startsAt: Date;
  endsAt: Date;
  /** The other party's name (consultant for a client, client for a consultant). */
  otherName: string;
  /** Absolute URL of the session join page, built with the router, never by hand. */
  joinUrl: string;
  /** Host part of APP_URL, used in the UID. */
  host: string;
  now: Date;
}

const utc = (date: Date): string => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

const TEXT_ESCAPES: Record<string, string> = { "\\": String.raw`\\`, ";": String.raw`\;`, ",": String.raw`\,`, "\n": String.raw`\n` };

/** RFC 5545 TEXT escaping: backslash, semicolon, comma and newline. */
export function escapeText(text: string): string {
  return text.replace(/[\\;,\n]/g, (char) => TEXT_ESCAPES[char] ?? char);
}

/**
 * Lines longer than 75 octets are folded (continuation lines start with a space),
 * without splitting a multi-byte (Arabic) character.
 */
export function foldLine(line: string): string {
  const chunks: string[] = [];
  let current = "";
  let currentBytes = 0;

  for (const char of line) {
    const limit = chunks.length === 0 ? 75 : 74;
    const size = Buffer.byteLength(char, "utf8");
    if (currentBytes + size > limit) {
      chunks.push(current);
      current = "";
      currentBytes = 0;
    }
    current += char;
    currentBytes += size;
  }
  chunks.push(current);

  return chunks.join("\r\n ");
}

export function buildIcs(input: IcsInput): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bright Path//Sessions//AR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:booking-${input.bookingId}@${input.host}`,
    `DTSTAMP:${utc(input.now)}`,
    `DTSTART:${utc(input.startsAt)}`,
    `DTEND:${utc(input.endsAt)}`,
    `SUMMARY:${escapeText(`جلسة استشارية مع ${input.otherName}`)}`,
    `DESCRIPTION:${escapeText(`رابط الدخول للجلسة:\n${input.joinUrl}`)}`,
    `URL:${input.joinUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT15M",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText("جلستك الاستشارية بعد 15 دقيقة")}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.map(foldLine).join("\r\n") + "\r\n";
}
