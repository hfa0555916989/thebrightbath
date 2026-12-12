import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { bookings, consultants } from "@/db/schema";
import { createSession } from "@/db/sessions";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { decisionHandler, notificationEmailHandler } from "@/lib/consultant-http";
import { decodeFlash } from "@/views/flash";
import { createBooking, createConsultant, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(async () => {
  await resetDb(db);
  process.env.APP_URL = "https://app.test";
});

async function post(userId: number | null, fields: Record<string, string> = {}, headers: Record<string, string> = {}) {
  const cookie = userId ? `${SESSION_COOKIE}=${(await createSession(db, { userId, remember: false } as never)).token}` : "";
  return new Request("https://app.test/x", { method: "POST", headers: { cookie, ...headers }, body: new URLSearchParams(fields) });
}
const flashOf = (res: Response) => {
  const raw = res.headers.getSetCookie().find((c) => c.startsWith("bp_flash="));
  return raw ? decodeFlash(decodeURIComponent(raw.split(";")[0]!.slice("bp_flash=".length))) : {};
};
const location = (res: Response) => new URL(res.headers.get("location")!).pathname;

describe("POST /consultant/booking/{id}/approve|reject", () => {
  it("الزائر لتسجيل الدخول، والعميل العادي 403", async () => {
    const c = await createConsultant(db);
    const { booking } = await createBooking(db, { consultantId: c.id, status: "pending_approval" });
    expect(location(await decisionHandler(makeCtx(db), await post(null), "approve", String(booking.id)))).toBe("/auth/access");
    const client = await createUser(db);
    expect((await decisionHandler(makeCtx(db), await post(client.id), "approve", String(booking.id))).status).toBe(403);
  });

  it("المستشار يقبل حجزه ويعود لقائمة الطلبات برسالة", async () => {
    const c = await createConsultant(db);
    const { booking } = await createBooking(db, { consultantId: c.id, status: "pending_approval" });
    const res = await decisionHandler(makeCtx(db), await post(c.user.id), "approve", String(booking.id));
    expect(location(res)).toBe("/consultant/pending-requests");
    expect(flashOf(res).success).toMatch(/^تم قبول الحجز/);
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.status).not.toBe("pending_approval");
  });

  it("يرفض بسبب من النموذج", async () => {
    const c = await createConsultant(db);
    const { booking } = await createBooking(db, { consultantId: c.id, status: "pending_approval" });
    const res = await decisionHandler(makeCtx(db), await post(c.user.id, { reason: "غير متاح" }), "reject", String(booking.id));
    expect(flashOf(res).success).toBe("تم رفض الحجز وإشعار العميل");
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]).toMatchObject({ status: "rejected", cancellationReason: "غير متاح" });
  });

  it("حجز مستشار آخر 403 ولا يتغير", async () => {
    const mine = await createConsultant(db);
    const other = await createConsultant(db);
    const { booking } = await createBooking(db, { consultantId: other.id, status: "pending_approval" });
    const res = await decisionHandler(makeCtx(db), await post(mine.user.id), "approve", String(booking.id));
    expect(res.status).toBe(403);
    expect((await db.select().from(bookings).where(eq(bookings.id, booking.id)))[0]!.status).toBe("pending_approval");
  });

  it("طلب من موقع آخر 403", async () => {
    const c = await createConsultant(db);
    const { booking } = await createBooking(db, { consultantId: c.id, status: "pending_approval" });
    const res = await decisionHandler(makeCtx(db), await post(c.user.id, {}, { origin: "https://evil.test" }), "approve", String(booking.id));
    expect(res.status).toBe(403);
  });
});

describe("PUT /consultant/profile/notification-email", () => {
  it("يحفظ البريد ويرجع للملف الشخصي", async () => {
    const c = await createConsultant(db);
    const res = await notificationEmailHandler(makeCtx(db), await post(c.user.id, { notification_email: "n@example.test" }, { referer: "https://app.test/consultant/profile" }));
    expect(location(res)).toBe("/consultant/profile");
    expect(flashOf(res).success).toBe("تم حفظ بريد الإشعارات");
    expect((await db.select().from(consultants).where(eq(consultants.id, c.id)))[0]!.notificationEmail).toBe("n@example.test");
  });

  it("العميل بلا سجل مستشار 403", async () => {
    const client = await createUser(db);
    expect((await notificationEmailHandler(makeCtx(db), await post(client.id, { notification_email: "a@b.co" }))).status).toBe(403);
  });
});
