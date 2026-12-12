import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { redirectFor } from "@/lib/booking-flow";
import { requiresAuth } from "@/lib/auth/protected";
import { proxy } from "@/proxy";
import { decodeFlash } from "@/views/flash";
import { noticeFlash } from "@/views/notices";

const b = (status: string, payment_status = "pending") => ({ id: 7, status, payment_status });

describe("خطوات الحجز", () => {
  it("صفحة الانتظار: الموافق عليه للدفع والمؤكد للتأكيد", () => {
    expect(redirectFor("waiting-approval", b("approved"))).toBe("/booking/7/payment");
    expect(redirectFor("waiting-approval", b("confirmed", "paid"))).toBe("/booking/7/confirmation");
    expect(redirectFor("waiting-approval", b("pending_approval"))).toBeNull();
  });

  it("صفحة الدفع: المدفوع للتأكيد، المنتظر للانتظار، المرفوض للقائمة", () => {
    expect(redirectFor("payment", b("confirmed", "paid"))).toBe("/booking/7/confirmation");
    expect(redirectFor("payment", b("pending_approval"))).toBe("/booking/7/waiting-approval?notice=booking_wait_for_approval");
    expect(redirectFor("payment", b("rejected"))).toBe("/consultations?notice=booking_rejected");
    expect(redirectFor("payment", b("approved"))).toBeNull();
  });
});

describe("رسائل ?notice=", () => {
  it("تعرف الرموز فقط ولا تعرض نصاً مرسلاً", () => {
    expect(decodeFlash(decodeURIComponent(noticeFlash("booking_rejected")!)).error).toBe("تم رفض طلب الحجز من قبل المستشار");
    expect(noticeFlash("<script>")).toBeNull();
    expect(noticeFlash("constructor")).toBeNull();
    expect(noticeFlash(null)).toBeNull();
  });
});

describe("middleware auth", () => {
  it("يحدد الصفحات المحمية", () => {
    for (const p of ["/my-bookings", "/booking/5/payment", "/dashboard", "/consultations/3/book"]) expect(requiresAuth(p, "control-panel"), p).toBe(p !== "/consultations/3/book");
    for (const p of ["/", "/consultations", "/consultations/3", "/payment/success", "/about"]) expect(requiresAuth(p, "control-panel"), p).toBe(false);
    for (const p of ["/consultant/dashboard", "/consultant/pending-requests", "/consultant/sessions", "/consultant/schedule", "/consultant/earnings", "/consultant/profile", "/consultant/client/4"]) expect(requiresAuth(p, "control-panel"), p).toBe(true);
  });

  it("الزائر يُحوَّل لصفحة الدخول ويُحفظ المسار المقصود", () => {
    const res = proxy(new NextRequest("https://app.test/my-bookings?x=1"));
    expect(new URL(res.headers.get("location")!).pathname).toBe("/auth/access");
    expect(res.cookies.get("bp_intended")?.value).toBe("/my-bookings?x=1");
  });

  it("صاحب الجلسة يمر، وطلبات POST لا تُحوَّل (المعالج يتولاها)", () => {
    expect(proxy(new NextRequest("https://app.test/my-bookings", { headers: { cookie: "bp_session=abc" } })).headers.get("location")).toBeNull();
    expect(proxy(new NextRequest("https://app.test/booking/5/pay", { method: "POST" })).headers.get("location")).toBeNull();
  });
});

describe("middleware auth: لوحة الإدارة", () => {
  it("صفحات الإدارة محمية ومسارها من ADMIN_PATH", () => {
    for (const p of ["/control-panel", "/control-panel/bookings", "/control-panel/bookings/4", "/control-panel/users", "/control-panel/profile"]) expect(requiresAuth(p, "control-panel"), p).toBe(true);
    expect(requiresAuth("/secret-door/users", "secret-door")).toBe(true);
    expect(requiresAuth("/control-panel/users", "secret-door")).toBe(false);
  });
});
