import { describe, expect, it } from "vitest";
import {
  canBeCancelled,
  isJoinWindowOpen,
  joinClosesAt,
  joinOpensAt,
  otherPartyInSession,
  paymentConfirmation,
  sessionEndsAt,
  sessionStartsAt,
  splitEarnings,
  statusLabel,
} from "@/lib/booking/domain";
import { zonedDateTime } from "@/lib/time";

// جلسة 10 أكتوبر 2026 الساعة 10:00 بتوقيت الرياض (= 07:00 UTC)
const session = { bookingDate: "2026-10-10", startTime: "10:00", endTime: "10:30" };
const riyadh = (dt: string) => zonedDateTime(dt.slice(0, 10), dt.slice(11));

describe("المناطق الزمنية", () => {
  it("10:00 بتوقيت الرياض = 07:00 UTC", () => {
    expect(sessionStartsAt(session).toISOString()).toBe("2026-10-10T07:00:00.000Z");
    expect(sessionEndsAt(session).toISOString()).toBe("2026-10-10T07:30:00.000Z");
  });

  it("يقبل الثواني كما يخزنها MySQL", () => {
    expect(sessionStartsAt({ ...session, startTime: "10:00:00" }).toISOString()).toBe("2026-10-10T07:00:00.000Z");
  });

  it("جلسة تعبر منتصف الليل تنتهي في اليوم التالي", () => {
    const overnight = { bookingDate: "2026-10-10", startTime: "23:30", endTime: "00:30" };
    expect(sessionEndsAt(overnight).toISOString()).toBe("2026-10-10T21:30:00.000Z");
  });

  it("منطقة بتوقيت صيفي تُحسب صحيحًا", () => {
    expect(zonedDateTime("2026-07-01", "12:00", "Europe/Paris").toISOString()).toBe("2026-07-01T10:00:00.000Z");
    expect(zonedDateTime("2026-01-01", "12:00", "Europe/Paris").toISOString()).toBe("2026-01-01T11:00:00.000Z");
  });
});

describe("نافذة الدخول", () => {
  it("تفتح قبل البداية بـ10 دقائق وتغلق بعد النهاية بـ30", () => {
    expect(joinOpensAt(session)).toEqual(riyadh("2026-10-10 09:50"));
    expect(joinClosesAt(session)).toEqual(riyadh("2026-10-10 11:00"));
  });

  it.each([
    ["2026-10-10 09:49:59", false],
    ["2026-10-10 09:50:00", true],
    ["2026-10-10 10:15", true],
    ["2026-10-10 11:00:00", true],
    ["2026-10-10 11:00:01", false],
  ])("%s → %s", (at, open) => {
    expect(isJoinWindowOpen(session, riyadh(at))).toBe(open);
  });

  it("شارة 'الطرف الآخر داخل الجلسة' تتطلب حجزًا مؤكدًا ونافذة مفتوحة ودخول الطرف الآخر", () => {
    const joined = new Date();
    const base = { ...session, status: "confirmed", clientJoinedAt: joined, consultantJoinedAt: null };
    const now = riyadh("2026-10-10 10:05");
    expect(otherPartyInSession(base, true, now)).toBe(true); // المستشار يرى دخول العميل
    expect(otherPartyInSession(base, false, now)).toBe(false); // العميل لا يرى نفسه
    expect(otherPartyInSession({ ...base, status: "cancelled" }, true, now)).toBe(false);
    expect(otherPartyInSession(base, true, riyadh("2026-10-10 12:00"))).toBe(false);
  });
});

describe("الإلغاء", () => {
  it("مسموح حتى ساعتين قبل الموعد", () => {
    const booking = { ...session, status: "confirmed" };
    expect(canBeCancelled(booking, riyadh("2026-10-10 07:59:59"))).toBe(true);
    expect(canBeCancelled(booking, riyadh("2026-10-10 08:00:00"))).toBe(false);
  });

  it.each(["cancelled", "completed", "no_show"])("حالة %s لا تُلغى", (status) => {
    expect(canBeCancelled({ ...session, status }, riyadh("2026-10-01 10:00"))).toBe(false);
  });
});

describe("الأرباح والتأكيد", () => {
  it("115 ريال بعمولة 20% → المستشار 92 والإدارة 23", () => {
    expect(splitEarnings(115, 20)).toEqual({ consultantEarnings: 92, adminEarnings: 23 });
  });

  it("العمولة الافتراضية 20% وتقريب لهللتين", () => {
    expect(splitEarnings(100, null)).toEqual({ consultantEarnings: 80, adminEarnings: 20 });
    expect(splitEarnings(99.99, 15)).toEqual({ consultantEarnings: 84.99, adminEarnings: 15 });
  });

  it("عمولة 0 تعني الإدارة بلا ربح", () => {
    expect(splitEarnings(50, 0)).toEqual({ consultantEarnings: 50, adminEarnings: 0 });
  });

  it("حجز بانتظار الدفع يتأكد، وغيره يُسجَّل فقط، والمكرر يُتجاهل", () => {
    expect(paymentConfirmation({ status: "approved", paymentStatus: "pending" })).toBe("confirm");
    expect(paymentConfirmation({ status: "cancelled", paymentStatus: "pending" })).toBe("record_only");
    expect(paymentConfirmation({ status: "confirmed", paymentStatus: "paid" })).toBe("already_paid");
  });

  it("تسميات الحالات بالعربية", () => {
    expect(statusLabel("confirmed")).toBe("مؤكد");
    expect(statusLabel("unknown_status")).toBe("unknown_status");
  });
});
