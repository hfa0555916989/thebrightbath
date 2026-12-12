import { describe, expect, it } from "vitest";
import { availableSlots, twelveHour } from "@/lib/booking/slots";
import { zonedDateTime } from "@/lib/time";

// Sunday 2026-05-03 is dow 0; 2026-05-04 Monday
const window = (dayOfWeek: number, startTime: string, endTime: string, isAvailable = true) => ({ dayOfWeek, startTime, endTime, isAvailable });
const at = (dt: string) => zonedDateTime(dt.slice(0, 10), dt.slice(11));

describe("المواعيد المتاحة", () => {
  it("تقسّم الفترة إلى نصف ساعة وتجمّعها باليوم مع اسمه بالعربية", () => {
    const out = availableSlots([window(1, "09:00", "10:30")], [], at("2026-05-03 08:00"), 3);
    expect(out).toEqual([
      {
        date: "2026-05-04",
        day_name: "الإثنين",
        formatted_date: "04/05/2026",
        slots: [
          { start: "09:00", end: "09:30", formatted: "09:00 AM" },
          { start: "09:30", end: "10:00", formatted: "09:30 AM" },
          { start: "10:00", end: "10:30", formatted: "10:00 AM" },
        ],
      },
    ]);
  });

  it("لا تُعرض فترة غير متاحة، ولا فترة لا تتسع لنصف ساعة", () => {
    expect(availableSlots([window(1, "09:00", "12:00", false)], [], at("2026-05-03 08:00"), 3)).toEqual([]);
    expect(availableSlots([window(1, "09:00", "09:20")], [], at("2026-05-03 08:00"), 3)).toEqual([]);
  });

  it("اليوم: تُحجب المواعيد التي تبدأ خلال ساعة", () => {
    const out = availableSlots([window(0, "09:00", "12:00")], [], at("2026-05-03 09:15"), 1);
    expect(out[0]!.slots.map((s) => s.start)).toEqual(["10:30", "11:00", "11:30"]);
  });

  it("الموعد المحجوز (بأي حالة نشطة) يختفي، وغيره في اليوم نفسه يبقى", () => {
    const out = availableSlots([window(1, "09:00", "10:30")], [{ bookingDate: "2026-05-04", startTime: "09:30:00" }], at("2026-05-03 08:00"), 3);
    expect(out[0]!.slots.map((s) => s.start)).toEqual(["09:00", "10:00"]);
  });

  it("تشمل اليوم الأخير من 30 يومًا فقط", () => {
    const sunday = [window(0, "09:00", "09:30")];
    const out = availableSlots(sunday, [], at("2026-05-03 00:10"), 30);
    expect(out.map((d) => d.date)).toEqual(["2026-05-03", "2026-05-10", "2026-05-17", "2026-05-24", "2026-05-31"]);
  });

  it("يحسب اليوم بتوقيت الرياض لا UTC", () => {
    // 2026-05-03 22:30 UTC is already Monday 01:30 in Riyadh
    const out = availableSlots([window(1, "09:00", "09:30")], [], new Date("2026-05-03T22:30:00Z"), 1);
    expect(out[0]!.date).toBe("2026-05-04");
  });

  it("الساعة بصيغة 12 ساعة كما في PHP", () => {
    expect([twelveHour("00:00"), twelveHour("12:30"), twelveHour("13:05"), twelveHour("23:59")]).toEqual(["12:00 AM", "12:30 PM", "01:05 PM", "11:59 PM"]);
  });
});
