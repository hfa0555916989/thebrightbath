import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { claimReminder } from "@/db/bookings";
import { sendDueReminders, type DueReminder } from "@/db/reminders";
import { bookings } from "@/db/schema";
import { zonedDateTime } from "@/lib/time";
import { createBooking } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";

let db: Db;
let close: () => Promise<void>;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

const at = (dt: string) => zonedDateTime(dt.slice(0, 10), dt.slice(11));

// نفس SessionReminderTest.php: جلسة 10 أكتوبر 2026 الساعة 10:00 بتوقيت الرياض، مدفوعة قبل أيام
const confirmed = (over: Partial<typeof bookings.$inferInsert> = {}) =>
  createBooking(db, { status: "confirmed", paymentStatus: "paid", paidAt: at("2026-10-05 12:00"), ...over });

function recorder() {
  const sent: DueReminder[] = [];
  return { sent, send: async (r: DueReminder) => void sent.push(r) };
}

const run = async (now: string, r = recorder()) => ({ result: await sendDueReminders(db, at(now), r.send), sent: r.sent });
const row = async (id: number) => (await db.select().from(bookings).where(eq(bookings.id, id)))[0]!;

describe("تذكيرات الجلسات", () => {
  it("لا شيء قبل أكثر من يوم", async () => {
    await confirmed();
    expect((await run("2026-10-08 09:00")).sent).toHaveLength(0);
  });

  it("تذكير 24 ساعة يُرسل مرة واحدة حتى لو تكرر التشغيل", async () => {
    const { booking } = await confirmed();
    const r = recorder();

    await run("2026-10-09 10:30", r);
    await run("2026-10-09 10:35", r);

    expect(r.sent.map((s) => s.kind)).toEqual(["24h"]);
    const after = await row(booking.id);
    expect(after.reminder24hSentAt).not.toBeNull();
    expect(after.reminder1hSentAt).toBeNull();
  });

  it("تذكير الساعة مرة واحدة بعد تذكير اليوم", async () => {
    const { booking } = await confirmed();
    const r = recorder();

    await run("2026-10-09 10:30", r);
    await run("2026-10-10 09:05", r);
    await run("2026-10-10 09:10", r);

    expect(r.sent.map((s) => s.kind)).toEqual(["24h", "1h"]);
    expect((await row(booking.id)).reminder1hSentAt).not.toBeNull();
  });

  it("حجز متأخر يأخذ تذكير الساعة فقط ويستهلك تذكير اليوم", async () => {
    const { booking } = await confirmed();
    const { sent } = await run("2026-10-10 09:30");

    expect(sent.map((s) => s.kind)).toEqual(["1h"]);
    expect((await row(booking.id)).reminder24hSentAt).not.toBeNull();
  });

  it("تذكير اليوم يُتخطى فورًا بعد الدفع لكن تُستهلك خانته", async () => {
    const { booking } = await confirmed({ paidAt: at("2026-10-09 17:40") });
    const { sent } = await run("2026-10-09 18:00");

    expect(sent).toHaveLength(0);
    expect((await row(booking.id)).reminder24hSentAt).not.toBeNull();
  });

  it("الحجوزات غير المؤكدة أو الملغاة بلا تذكيرات", async () => {
    await confirmed({ status: "cancelled" });
    await createBooking(db, { status: "approved", startTime: "11:00", endTime: "11:30" });

    expect((await run("2026-10-10 09:30")).sent).toHaveLength(0);
  });

  it("جلسة بدأت لا يصلها تذكير", async () => {
    await confirmed();
    expect((await run("2026-10-10 10:05")).sent).toHaveLength(0);
  });

  it("نافذة الدخول: إيميل واحد 'ادخل الآن' يحل محل التذكيرات", async () => {
    const { booking } = await confirmed();
    const r = recorder();

    await run("2026-10-10 09:55", r);
    await run("2026-10-10 09:58", r);

    expect(r.sent.map((s) => s.kind)).toEqual(["open"]);
    const after = await row(booking.id);
    expect([after.roomOpenSentAt, after.reminder1hSentAt, after.reminder24hSentAt].every((v) => v !== null)).toBe(true);
  });

  it("من دخل الغرفة أصلًا لا يصله إيميل الدخول", async () => {
    await confirmed({ clientJoinedAt: at("2026-10-10 09:52") });
    const { sent } = await run("2026-10-10 09:55");

    expect(sent[0]?.recipients).toEqual({ client: false, consultant: true });
  });

  it("تشغيلان متزامنان يرسلان مرة واحدة", async () => {
    await confirmed();
    const r = recorder();
    await Promise.all([run("2026-10-09 10:30", r), run("2026-10-09 10:30", r)]);

    expect(r.sent).toHaveLength(1);
  });

  it("التقاط الحجز (claim) ينجح لمرة واحدة فقط", async () => {
    const { booking } = await confirmed();
    const now = new Date();

    expect(await claimReminder(db, booking.id, "reminder1hSentAt", now)).toBe(true);
    expect(await claimReminder(db, booking.id, "reminder1hSentAt", now)).toBe(false);
  });
});
