import { NextResponse } from "next/server";
import { clientIps } from "@/lib/client-ip";
import { currentUser } from "@/lib/auth/session-cookie";
import { forbidden, formOf, backOf, sameOrigin } from "@/lib/auth/http";
import { routePath } from "@/lib/routes";
import { nowOf, UserFacingError, type Ctx } from "@/services/context";
import { cancelByClient, requestBooking } from "@/services/bookings";
import { createPaymentForBooking } from "@/services/payments";
import { encodeFlash, FLASH_COOKIE, safeOld, type Flash } from "@/views/flash";

/** 303 so the browser follows with GET; a flash message rides in the one-time cookie. */
export function go(request: Request, to: string, flash?: Flash): NextResponse {
  const response = NextResponse.redirect(new URL(to, request.url), 303);
  if (flash) response.cookies.set(FLASH_COOKIE, encodeFlash(flash), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 120 });
  return response;
}

export const idOf = (raw: string): number => (/^[1-9]\d{0,9}$/.test(raw) ? Number(raw) : 0);

/** The `auth` middleware for a form post: a guest goes to login. */
export async function withClient(ctx: Ctx, request: Request, run: (userId: number) => Promise<NextResponse>): Promise<NextResponse> {
  if (!sameOrigin(request)) return forbidden();
  const user = await currentUser(ctx.db, request, nowOf(ctx));
  if (!user) return go(request, routePath("login"));
  return run(user.id);
}

const FIELD_MESSAGES = { booking_date: "تاريخ الحجز مطلوب", start_time: "وقت البداية مطلوب", duration: "مدة الجلسة مطلوبة" } as const;

/** POST /consultations/{consultant}/book */
export const bookHandler = (ctx: Ctx, request: Request, consultantId: string) =>
  withClient(ctx, request, async (userId) => {
    const form = await formOf(request);
    const back = backOf(request, routePath("consultations.show", { consultant: idOf(consultantId) }));
    const old = safeOld(form);
    for (const [field, message] of Object.entries(FIELD_MESSAGES)) {
      if (!form[field]) return go(request, back, { errors: { [field]: message }, old });
    }
    try {
      const booking = await requestBooking(ctx, {
        userId,
        consultantId: idOf(consultantId),
        bookingDate: form.booking_date!,
        startTime: form.start_time!,
        duration: Number(form.duration),
        notes: form.notes ?? null,
      });
      return go(request, routePath("consultations.waiting-approval", { booking: booking.id }), { success: "تم إرسال طلب الحجز للمستشار. سيتم إشعارك عند الموافقة." });
    } catch (error) {
      if (!(error instanceof UserFacingError)) throw error;
      if (error.status === 404) return new NextResponse("Not Found", { status: 404 });
      const field = error.message.startsWith("هذا الموعد") ? "booking" : error.message.includes("تاريخ") ? "booking_date" : error.message.includes("وقت") ? "start_time" : error.message.includes("مدة") ? "duration" : error.message.includes("الملاحظات") ? "notes" : "booking";
      return go(request, back, { errors: { [field]: error.message }, old });
    }
  });

/** DELETE /booking/{booking}/cancel (forms send POST + _method=DELETE) */
export const cancelHandler = (ctx: Ctx, request: Request, bookingId: string) =>
  withClient(ctx, request, async (userId) => {
    const back = backOf(request, routePath("consultations.my-bookings"));
    try {
      const message = await cancelByClient(ctx, idOf(bookingId), userId, clientIps(request.headers));
      return go(request, back, { success: message });
    } catch (error) {
      if (!(error instanceof UserFacingError)) throw error;
      if (error.status === 403) return forbidden();
      return go(request, back, { errors: { cancel: error.message } });
    }
  });

/** POST /booking/{booking}/pay → the bank's payment page */
export const payHandler = (ctx: Ctx, request: Request, bookingId: string) =>
  withClient(ctx, request, async (userId) => {
    const back = backOf(request, routePath("consultations.payment", { booking: idOf(bookingId) }));
    try {
      const url = await createPaymentForBooking(ctx, { bookingId: idOf(bookingId), userId, ips: clientIps(request.headers) });
      return NextResponse.redirect(url, 303);
    } catch (error) {
      if (!(error instanceof UserFacingError)) {
        console.error("Payment initiation failed", { booking_id: bookingId, error: error instanceof Error ? error.message : String(error) });
        return go(request, back, { error: error instanceof Error ? error.message : "حدث خطأ غير متوقع" });
      }
      if (error.status === 403) return forbidden();
      return go(request, back, { error: error.message });
    }
  });
