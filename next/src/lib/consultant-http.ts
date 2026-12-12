import { NextResponse } from "next/server";
import { consultantOfUser } from "@/db/consultantPanel";
import { backOf, forbidden, formOf } from "@/lib/auth/http";
import { routePath } from "@/lib/routes";
import { go, idOf, withClient } from "@/lib/booking-http";
import { decide, updateNotificationEmail } from "@/services/consultantPanel";
import type { Ctx } from "@/services/context";

/** The consultant behind the request; users without a consultant record get 403 as before. */
async function asConsultant(ctx: Ctx, request: Request, run: (userId: number, consultantId: number) => Promise<NextResponse>): Promise<NextResponse> {
  return withClient(ctx, request, async (userId) => {
    const consultant = await consultantOfUser(ctx.db, userId);
    return consultant ? run(userId, consultant.id) : forbidden();
  });
}

/** PUT /consultant/profile/notification-email (forms send POST + _method=PUT) */
export const notificationEmailHandler = (ctx: Ctx, request: Request) =>
  asConsultant(ctx, request, async (_userId, consultantId) => {
    const flash = await updateNotificationEmail(ctx, consultantId, await formOf(request));
    return go(request, backOf(request, routePath("consultant.profile")), flash);
  });

/** POST /consultant/booking/{booking}/approve | reject */
export const decisionHandler = (ctx: Ctx, request: Request, action: "approve" | "reject", bookingId: string) =>
  asConsultant(ctx, request, async (userId) => {
    const form = action === "reject" ? await formOf(request) : {};
    try {
      return go(request, backOf(request, routePath("consultant.pending-requests")), await decide(ctx, action, idOf(bookingId), userId, form.reason));
    } catch (error) {
      if (error instanceof Error && "status" in error && (error as { status: number }).status === 403) return forbidden();
      throw error;
    }
  });
