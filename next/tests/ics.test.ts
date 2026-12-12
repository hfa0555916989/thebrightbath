import { describe, expect, it } from "vitest";
import vectors from "./fixtures/php-vectors.json";
import { buildIcs, escapeText, foldLine } from "@/lib/calendar/ics";
import { zonedDateTime } from "@/lib/time";

describe("ملف التقويم — مطابقة PHP", () => {
  it.each(vectors.ics)("escape وfold يعطيان نفس مخرجات PHP", ({ text, escaped, folded }) => {
    expect(escapeText(text)).toBe(escaped);
    expect(foldLine("SUMMARY:" + escaped)).toBe(folded);
  });
});

describe("دعوة التقويم (SessionReminderTest)", () => {
  const input = {
    bookingId: 42,
    startsAt: zonedDateTime("2026-10-10", "10:00"),
    endsAt: zonedDateTime("2026-10-10", "10:30"),
    otherName: "د. أحمد بن عبدالله الاستشاري المعتمد في التوجيه المهني والأكاديمي",
    joinUrl: "https://example.com/video-call/42/join?token=" + "a".repeat(60),
    host: "example.com",
    now: new Date("2026-10-05T09:00:00Z"),
  };
  const ics = buildIcs(input);

  it("يبدأ بـ VCALENDAR ويعرض الوقت UTC (10:00 الرياض = 07:00 UTC)", () => {
    expect(ics.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
    expect(ics).toContain("DTSTART:20261010T070000Z\r\n");
    expect(ics).toContain("DTEND:20261010T073000Z\r\n");
    expect(ics).toContain("DTSTAMP:20261005T090000Z\r\n");
    expect(ics).toContain("UID:booking-42@example.com\r\n");
  });

  it("رابط الدخول موجود بعد إزالة الطي", () => {
    expect(ics.replaceAll("\r\n ", "")).toContain("URL:" + input.joinUrl);
  });

  it("لا سطر يتجاوز 75 بايت ولا يُقسم حرف عربي", () => {
    for (const line of ics.split("\r\n")) {
      expect(Buffer.byteLength(line, "utf8")).toBeLessThanOrEqual(75);
      expect(line).not.toContain("�");
    }
  });

  it("ينتهي بـ END:VCALENDAR وسطر جديد", () => {
    expect(ics.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });
});
