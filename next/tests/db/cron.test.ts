import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Db } from "@/db";
import { eq } from "drizzle-orm";
import { bookings, emailOutbox, loginCodes, rateLimits, sessions } from "@/db/schema";
import { enqueueEmail } from "@/db/outbox";
import { createSession } from "@/db/sessions";
import { cronRoute } from "@/lib/cron";
import { CRON_JOBS } from "@/lib/cron-jobs";
import { zonedDateTime } from "@/lib/time";
import { runMaintenance } from "@/services/maintenance";
import { sendSessionReminders } from "@/services/reminders";
import { createBooking, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

const at = (dt: string) => zonedDateTime(dt.slice(0, 10), dt.slice(11));
const ctxAt = (dt: string) => makeCtx(db, { now: () => at(dt) });

/** session 2026-10-10 10:00 Riyadh, confirmed and paid days ago */
const confirmed = (over: Partial<typeof bookings.$inferInsert> = {}) =>
  createBooking(db, { status: "confirmed", paymentStatus: "paid", paidAt: at("2026-10-05 12:00"), confirmedAt: at("2026-10-05 12:00"), ...over });

describe("تذكيرات الجلسات", () => {
  it("قبل أكثر من يوم: لا شيء", async () => {
    await confirmed();
    const ctx = ctxAt("2026-10-09 09:00");
    expect(await sendSessionReminders(ctx)).toEqual({ "24h": 0, "1h": 0, open: 0 });
    expect(ctx.notifier.sent).toHaveLength(0);
  });

  it("تذكير 24 ساعة للطرفين مرة واحدة", async () => {
    const { booking, consultant, user } = await confirmed();
    const ctx = ctxAt("2026-10-09 10:00");

    expect(await sendSessionReminders(ctx)).toEqual({ "24h": 1, "1h": 0, open: 0 });
    expect(ctx.notifier.of("session_reminder").map((n) => [n.audience, n.to, n.kind, n.bookingId])).toEqual([
      ["client", user!.email, "24h", booking.id],
      ["consultant", consultant!.user.email, "24h", booking.id],
    ]);

    await sendSessionReminders(ctx);
    expect(ctx.notifier.sent).toHaveLength(2);
  });

  it("تذكير الساعة، ثم إيميل فتح الغرفة، كلٌّ مرة", async () => {
    await confirmed();
    const hour = ctxAt("2026-10-10 09:00");
    expect(await sendSessionReminders(hour)).toEqual({ "24h": 0, "1h": 1, open: 0 });
    expect(hour.notifier.of("session_reminder").map((n) => n.kind)).toEqual(["1h", "1h"]);

    const open = ctxAt("2026-10-10 09:52");
    expect(await sendSessionReminders(open)).toEqual({ "24h": 0, "1h": 0, open: 1 });
    expect(open.notifier.of("session_reminder").map((n) => n.kind)).toEqual(["open", "open"]);
    expect(await sendSessionReminders(open)).toEqual({ "24h": 0, "1h": 0, open: 0 });
  });

  it("من دخل الغرفة لا يصله 'الغرفة مفتوحة'", async () => {
    const { consultant } = await confirmed({ clientJoinedAt: at("2026-10-10 09:51") });
    const ctx = ctxAt("2026-10-10 09:52");
    await sendSessionReminders(ctx);
    expect(ctx.notifier.of("session_reminder").map((n) => [n.audience, n.to])).toEqual([["consultant", consultant!.user.email]]);
  });

  it("حجز تأكد قبل قليل لا يصله تذكير 24 ساعة", async () => {
    await confirmed({ paidAt: at("2026-10-09 09:30"), confirmedAt: at("2026-10-09 09:30") });
    const ctx = ctxAt("2026-10-09 10:00");
    expect(await sendSessionReminders(ctx)).toEqual({ "24h": 0, "1h": 0, open: 0 });
  });

  it("غير المؤكد والملغى والذي بدأ لا يصله شيء", async () => {
    await createBooking(db, { status: "approved" });
    await createBooking(db, { status: "cancelled" });
    await confirmed();
    const ctx = ctxAt("2026-10-10 10:05");
    expect(await sendSessionReminders(ctx)).toEqual({ "24h": 0, "1h": 0, open: 0 });
  });

  it("فشل الإرسال لأحد الطرفين لا يمنع الآخر ولا يوقف التشغيل", async () => {
    await confirmed();
    const ctx = ctxAt("2026-10-09 10:00");
    ctx.notifier.failWith = new Error("mail down");
    await expect(sendSessionReminders(ctx)).resolves.toEqual({ "24h": 1, "1h": 0, open: 0 });
  });
});

describe("الصيانة اليومية", () => {
  it("تحذف المنتهي فقط وتبقي الحيّ", async () => {
    const now = at("2026-10-10 03:30");
    const user = await createUser(db);
    await createSession(db, { userId: user.id }, new Date(now.getTime() - 3 * 24 * 3600_000)); // expired
    await createSession(db, { userId: user.id, remember: true }, now); // live
    await db.insert(loginCodes).values([
      { email: "a@x.test", codeHash: "h", expiresAt: new Date(now.getTime() - 2 * 24 * 3600_000) },
      { email: "b@x.test", codeHash: "h", expiresAt: new Date(now.getTime() + 600_000) },
    ]);
    await db.insert(rateLimits).values([
      { key: "old", count: 3, resetAt: new Date(now.getTime() - 1000) },
      { key: "live", count: 1, resetAt: new Date(now.getTime() + 60_000) },
    ]);
    const old = await enqueueEmail(db, { type: "welcome", to: "a@x.test", subject: "s", html: "h", attachments: [] }, now);
    const recent = await enqueueEmail(db, { type: "welcome", to: "b@x.test", subject: "s", html: "h", attachments: [] }, now);
    const pending = await enqueueEmail(db, { type: "welcome", to: "c@x.test", subject: "s", html: "h", attachments: [] }, now);
    await db.update(emailOutbox).set({ status: "sent", sentAt: new Date(now.getTime() - 40 * 24 * 3600_000) }).where(eq(emailOutbox.id, old));
    await db.update(emailOutbox).set({ status: "sent", sentAt: new Date(now.getTime() - 2 * 24 * 3600_000) }).where(eq(emailOutbox.id, recent));

    expect(await runMaintenance(makeCtx(db, { now: () => now }))).toEqual({ sessions: 1, loginCodes: 1, rateLimits: 1, sentEmails: 1 });

    expect(await db.select().from(sessions)).toHaveLength(1);
    expect(await db.select().from(loginCodes)).toHaveLength(1);
    expect((await db.select().from(rateLimits)).map((r) => r.key)).toEqual(["live"]);
    expect((await db.select().from(emailOutbox)).map((r) => r.id).sort()).toEqual([recent, pending].sort());
  });
});

describe("جدولة Cron", () => {
  const root = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url));

  it("vercel.json يطابق قائمة المهام تمامًا", () => {
    const { crons } = JSON.parse(readFileSync(root("vercel.json"), "utf8"));
    expect(crons).toEqual(CRON_JOBS.map(({ path, schedule }) => ({ path, schedule })));
  });

  it("لكل مهمة ملف route، ولا route في api/cron خارج القائمة", () => {
    for (const job of CRON_JOBS) expect(existsSync(root(`src/app${job.path}/route.ts`)), job.path).toBe(true);

    const dirs = readdirSync(root("src/app/api/cron")).map((d) => `/api/cron/${d}`);
    expect(dirs.sort()).toEqual(CRON_JOBS.map((j) => j.path).sort());
  });

  it("كل أمر مجدول في Laravel له مهمة بنفس التكرار", () => {
    const console_ = readFileSync(root("../routes/console.php"), "utf8");
    const scheduled = [...console_.matchAll(/Schedule::command\('([^']+)'\)->(\w+)\(\)/g)].map((m) => [m[1]!, m[2]!] as const);
    expect(scheduled.length).toBeGreaterThan(0);

    const cadence: Record<string, string> = { everyTenMinutes: "*/10 * * * *", everyFiveMinutes: "*/5 * * * *" };
    for (const [command, every] of scheduled) {
      const job = CRON_JOBS.find((j) => j.laravel === command);
      expect(job, command).toBeDefined();
      expect(job!.schedule, command).toBe(cadence[every]);
    }
  });

  it("المسار بلا سر صحيح يرفض ولا ينفذ المهمة", async () => {
    let ran = 0;
    const handler = cronRoute(async () => ({ ran: ++ran }));
    process.env.CRON_SECRET = "s3cret";

    expect((await handler(new Request("https://x.test"))).status).toBe(401);
    expect((await handler(new Request("https://x.test", { headers: { authorization: "Bearer nope" } }))).status).toBe(401);
    expect(ran).toBe(0);

    const ok = await handler(new Request("https://x.test", { headers: { authorization: "Bearer s3cret" } }));
    expect(await ok.json()).toEqual({ ran: 1 });
    delete process.env.CRON_SECRET;
  });
});
