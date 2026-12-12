import { describe, expect, it } from "vitest";
import { planReminder, reminderRecipients, type ReminderState } from "@/lib/booking/reminders";
import { zonedDateTime } from "@/lib/time";

// نفس SessionReminderTest.php: جلسة 10 أكتوبر 2026 الساعة 10:00 بتوقيت الرياض، مدفوعة قبل أيام
const at = (dt: string) => zonedDateTime(dt.slice(0, 10), dt.slice(11));

const booking = (over: Partial<ReminderState> = {}): ReminderState => ({
  bookingDate: "2026-10-10",
  startTime: "10:00",
  endTime: "10:30",
  room_open_sent_at: null,
  reminder_1h_sent_at: null,
  reminder_24h_sent_at: null,
  confirmedAt: at("2026-10-05 12:00"),
  ...over,
});

describe("خطة التذكيرات", () => {
  it("لا شيء قبل أكثر من يوم", () => {
    expect(planReminder(booking(), at("2026-10-08 09:00"))).toBeNull();
  });

  it("تذكير 24 ساعة قبل الموعد", () => {
    expect(planReminder(booking(), at("2026-10-09 10:30"))).toEqual({ claim: ["reminder_24h_sent_at"], send: "24h" });
  });

  it("بعد إرسال 24h لا يتكرر", () => {
    const sent = booking({ reminder_24h_sent_at: at("2026-10-09 10:30") });
    expect(planReminder(sent, at("2026-10-09 10:35"))).toBeNull();
  });

  it("تذكير الساعة، ويستهلك تذكير 24h المتأخر", () => {
    expect(planReminder(booking({ reminder_24h_sent_at: at("2026-10-09 10:30") }), at("2026-10-10 09:05"))).toEqual({
      claim: ["reminder_1h_sent_at", "reminder_24h_sent_at"],
      send: "1h",
    });
  });

  it("حجز متأخر (قبل 30 دقيقة) يأخذ تذكير الساعة فقط", () => {
    expect(planReminder(booking(), at("2026-10-10 09:30"))).toEqual({
      claim: ["reminder_1h_sent_at", "reminder_24h_sent_at"],
      send: "1h",
    });
  });

  it("حد الـ65 دقيقة: 65 تذكير ساعة و66 تذكير يوم", () => {
    expect(planReminder(booking(), at("2026-10-10 08:55"))?.send).toBe("1h");
    expect(planReminder(booking(), at("2026-10-10 08:54"))?.send).toBe("24h");
  });

  it("24h يُتخطى فورًا بعد الدفع لكن تُستهلك خانته", () => {
    const fresh = booking({ confirmedAt: at("2026-10-09 17:40") });
    expect(planReminder(fresh, at("2026-10-09 18:00"))).toEqual({ claim: ["reminder_24h_sent_at"], send: null });
  });

  it("الغرفة مفتوحة: إيميل 'ادخل الآن' يحل محل أي تذكير لم يُرسل", () => {
    expect(planReminder(booking(), at("2026-10-10 09:55"))).toEqual({
      claim: ["room_open_sent_at", "reminder_1h_sent_at", "reminder_24h_sent_at"],
      send: "open",
    });
    expect(planReminder(booking({ room_open_sent_at: at("2026-10-10 09:51") }), at("2026-10-10 09:56"))).toBeNull();
  });

  it("جلسة بدأت أو انتهت لا يصلها تذكير", () => {
    expect(planReminder(booking(), at("2026-10-10 10:05"))).toBeNull();
    expect(planReminder(booking(), at("2026-10-10 12:00"))).toBeNull();
  });

  it("إيميل الدخول لا يُرسل لمن دخل الغرفة أصلًا", () => {
    expect(reminderRecipients("open", { client: true, consultant: false })).toEqual({ client: false, consultant: true });
    expect(reminderRecipients("1h", { client: true, consultant: true })).toEqual({ client: true, consultant: true });
  });
});
