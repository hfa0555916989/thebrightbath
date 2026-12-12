import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { bookings, videoCallMessages, videoCalls } from "@/db/schema";
import { createSession } from "@/db/sessions";
import { SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { downloadHandler, endHandler, filesHandler, uploadHandler } from "@/lib/session-http";
import { createBooking, createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";
import { MemoryStore } from "../helpers/store";
import { endSession, getOrCreateVideoCall, joinSession } from "@/services/sessions";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());

// Booking: Saturday 2026-10-10 10:00–10:30 Riyadh → room opens 09:50, closes 11:00
const AT = (hhmm: string) => new Date(`2026-10-10T${hhmm}:00+03:00`);
const ROOM_URL = "https://bp.daily.co/bp-room";

interface DailyCall { method: string; url: string; headers: Record<string, string>; body: any }

function dailyFake(options: { fail?: boolean } = {}) {
  const calls: DailyCall[] = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    const call: DailyCall = { method: String(init?.method), url: String(url), headers: init?.headers as Record<string, string>, body: init?.body ? JSON.parse(String(init.body)) : null };
    calls.push(call);
    if (options.fail) return new Response("{}", { status: 500 });
    if (call.method === "POST" && call.url.endsWith("/rooms")) return Response.json({ name: call.body.name, url: ROOM_URL });
    if (call.url.endsWith("/meeting-tokens")) return Response.json({ token: `token-for-${call.body.properties.user_id}` });
    if (call.method === "DELETE") return Response.json({ deleted: true });
    return Response.json({}, { status: 404 });
  });
  return { calls, fetch: fetchImpl as unknown as typeof fetch, rooms: () => calls.filter((c) => c.url.endsWith("/rooms") && c.method === "POST"), tokens: () => calls.filter((c) => c.url.endsWith("/meeting-tokens")), deletes: () => calls.filter((c) => c.method === "DELETE") };
}

let made: Awaited<ReturnType<typeof createBooking>>;
let clientId: number;
let consultantUserId: number;
beforeEach(async () => {
  await resetDb(db);
  made = await createBooking(db, { status: "confirmed", paymentStatus: "paid" });
  clientId = made.booking.userId;
  consultantUserId = made.consultant!.user.id;
});

const ctxFor = (hhmm: string, daily = dailyFake(), over: Record<string, unknown> = {}) => ({
  daily,
  ctx: makeCtx(db, { now: () => AT(hhmm), fetch: daily.fetch, daily: { apiKey: "test-daily-key", apiUrl: "https://api.daily.test/v1" }, store: new MemoryStore(), ...over }),
});

const page = async (r: ReturnType<typeof joinSession>) => {
  const result = await r;
  if (result.kind !== "page") throw new Error(`expected page, got ${result.kind}`);
  return result;
};

describe("الدخول إلى الجلسة", () => {
  it("قبل النافذة: انتظار ولا تُنشأ غرفة", async () => {
    const { ctx, daily } = ctxFor("09:40");
    const result = await page(joinSession(ctx, made.booking.id, clientId));
    expect(result.state).toBe("waiting");
    expect(daily.calls).toHaveLength(0);
  });

  it("داخل النافذة: غرفة خاصة وتوكن ضيف بأوقات النافذة", async () => {
    const { ctx, daily } = ctxFor("09:55");
    const result = await page(joinSession(ctx, made.booking.id, clientId));

    expect(result).toMatchObject({ state: "live", roomUrl: ROOM_URL, token: `token-for-${clientId}`, isConsultant: false });
    const [room] = daily.rooms();
    expect(room!.headers.Authorization).toBe("Bearer test-daily-key");
    expect(room!.url).toBe("https://api.daily.test/v1/rooms");
    expect(room!.body.privacy).toBe("private");
    expect(room!.body.properties).toMatchObject({ nbf: AT("09:50").getTime() / 1000, exp: AT("11:00").getTime() / 1000, eject_at_room_exp: true, max_participants: 4 });
    expect(room!.body.name).toMatch(new RegExp(`^bp-${made.booking.id}-[a-z0-9]{10}$`));

    const [token] = daily.tokens();
    expect(token!.body.properties).toMatchObject({ is_owner: false, room_name: room!.body.name, exp: room!.body.properties.exp, eject_at_token_exp: true });

    const [call] = await db.select().from(videoCalls);
    expect(call).toMatchObject({ dailyRoomUrl: ROOM_URL, status: "active" });
    expect(call!.startedAt).not.toBeNull();
  });

  it("الغرفة تُنشأ مرة واحدة (حتى مع دخول الطرفين معًا) والمستشار owner", async () => {
    const { ctx, daily } = ctxFor("09:55");
    await Promise.all([joinSession(ctx, made.booking.id, clientId), joinSession(ctx, made.booking.id, consultantUserId)]);
    expect(daily.rooms()).toHaveLength(1);
    expect(await db.select().from(videoCalls)).toHaveLength(1);
    expect(daily.tokens().map((t) => t.body.properties.is_owner).sort()).toEqual([false, true]);
  });

  it("بعد النافذة أو بعد اكتمال الحجز: منتهية بلا اتصال بـ Daily", async () => {
    const late = ctxFor("11:05");
    expect((await page(joinSession(late.ctx, made.booking.id, clientId))).state).toBe("ended");
    expect(late.daily.calls).toHaveLength(0);

    await db.update(bookings).set({ status: "completed" });
    expect((await page(joinSession(ctxFor("10:10").ctx, made.booking.id, clientId))).state).toBe("ended");
  });

  it("بلا مفتاح Daily أو عند عطله: unavailable لا خطأ", async () => {
    const none = ctxFor("10:00", dailyFake(), { daily: { apiKey: "" } });
    expect((await page(joinSession(none.ctx, made.booking.id, clientId))).state).toBe("unavailable");
    expect(none.daily.calls).toHaveLength(0);

    const down = ctxFor("10:00", dailyFake({ fail: true }));
    expect((await page(joinSession(down.ctx, made.booking.id, clientId))).state).toBe("unavailable");
    expect((await db.select().from(videoCalls))[0]!.dailyRoomUrl).toBeNull();
  });

  it("غريب لا يدخل، والحجز غير المدفوع يُحوَّل للدفع، وغير المؤكد يُرفض", async () => {
    const { ctx, daily } = ctxFor("10:00");
    const stranger = await createUser(db);
    await expect(joinSession(ctx, made.booking.id, stranger.id)).rejects.toMatchObject({ status: 403 });
    expect(daily.calls).toHaveLength(0);

    await db.update(bookings).set({ status: "approved" });
    expect((await joinSession(ctx, made.booking.id, clientId)).kind).toBe("redirect_payment");
    await db.update(bookings).set({ status: "cancelled" });
    expect(await joinSession(ctx, made.booking.id, clientId)).toMatchObject({ kind: "not_confirmed", message: "لا يمكن الانضمام إلى جلسة غير مؤكدة." });
  });
});

describe("تنبيه الدخول", () => {
  it("دخول العميل ينبّه المستشار فقط، ومرة واحدة لكل طرف حتى مع إعادة الدخول", async () => {
    const { ctx } = ctxFor("10:00");
    await joinSession(ctx, made.booking.id, clientId);
    await joinSession(ctx, made.booking.id, clientId);
    expect(ctx.notifier.sent).toMatchObject([{ type: "participant_joined", audience: "consultant", to: made.consultant!.user.email }]);

    await joinSession(ctx, made.booking.id, consultantUserId);
    await joinSession(ctx, made.booking.id, consultantUserId);
    expect(ctx.notifier.of("participant_joined").map((n) => [n.audience, n.to])).toEqual([["consultant", made.consultant!.user.email], ["client", made.user!.email]]);

    const [row] = await db.select().from(bookings);
    expect(row!.clientJoinedAt).not.toBeNull();
    expect(row!.consultantJoinedAt).not.toBeNull();
  });

  it("لا تنبيه خارج النافذة أو عند عطل Daily، وفشل الإيميل لا يمنع الدخول", async () => {
    const early = ctxFor("09:30");
    await joinSession(early.ctx, made.booking.id, clientId);
    expect(early.ctx.notifier.sent).toHaveLength(0);

    const down = ctxFor("10:00", dailyFake({ fail: true }));
    await joinSession(down.ctx, made.booking.id, clientId);
    expect(down.ctx.notifier.sent).toHaveLength(0);

    const broken = ctxFor("10:00");
    broken.ctx.notifier.failWith = new Error("mail down");
    expect((await page(joinSession(broken.ctx, made.booking.id, clientId))).state).toBe("live");
  });
});

describe("إنهاء الجلسة", () => {
  it("المستشار ينهيها: الحجز مكتمل والغرفة تُحذف", async () => {
    const { ctx, daily } = ctxFor("10:10");
    await joinSession(ctx, made.booking.id, clientId);

    expect(await endSession(ctx, made.booking.id, consultantUserId)).toEqual({ redirectRoute: "consultant.dashboard" });
    expect((await db.select().from(bookings))[0]!.status).toBe("completed");
    expect((await db.select().from(videoCalls))[0]).toMatchObject({ status: "ended" });
    expect(daily.deletes()).toHaveLength(1);
    expect(daily.deletes()[0]!.url).toContain("/rooms/bp-");
  });

  it("العميل يغادر فقط ولا تنتهي الجلسة", async () => {
    const { ctx, daily } = ctxFor("10:10");
    await joinSession(ctx, made.booking.id, clientId);
    expect(await endSession(ctx, made.booking.id, clientId)).toEqual({ redirectRoute: "client.dashboard" });
    expect((await db.select().from(bookings))[0]!.status).toBe("confirmed");
    expect(daily.deletes()).toHaveLength(0);
  });

  it("غريب لا ينهيها", async () => {
    const stranger = await createUser(db);
    await expect(endSession(ctxFor("10:10").ctx, made.booking.id, stranger.id)).rejects.toMatchObject({ status: 403 });
  });
});

describe("ملفات الجلسة (HTTP)", () => {
  const cookie = async (userId: number) => (await createSession(db, { userId }, AT("10:00"))).token;
  const req = async (userId: number | null, url: string, init: RequestInit = {}) =>
    new Request(url, { ...init, headers: { ...(userId ? { cookie: `${SESSION_COOKIE}=${await cookie(userId)}` } : {}), ...(init.headers ?? {}) } });
  const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 10]);
  const upload = async (userId: number, callId: number, name: string, bytes: Uint8Array, ctx: ReturnType<typeof ctxFor>["ctx"]) => {
    const form = new FormData();
    form.set("file", new File([Buffer.from(bytes)], name));
    return uploadHandler(ctx, await req(userId, `https://app.test/video-call/${callId}/upload`, { method: "POST", body: form }), String(callId));
  };

  it("الطرفان يتشاركان الملفات بخصوصية: رفع، قائمة، تنزيل", async () => {
    const { ctx } = ctxFor("10:00");
    const call = await getOrCreateVideoCall(ctx, made.booking.id);

    const res = await upload(clientId, call.id, "cv.pdf", PDF, ctx);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ success: true, file: { name: "cv.pdf", mine: true, size: "9 B" } });

    const [message] = await db.select().from(videoCallMessages);
    expect(message!.filePath).toMatch(new RegExp(`^session-files/${call.id}/[A-Za-z0-9]{40}\\.pdf$`));
    expect(message).toMatchObject({ type: "file", fileType: "application/pdf", fileSize: 9 });
    expect((ctx.store as MemoryStore).files.has(message!.filePath!)).toBe(true);

    const list = await (await filesHandler(ctx, await req(consultantUserId, "https://app.test/x"), String(call.id))).json();
    expect(list.files).toMatchObject([{ name: "cv.pdf", mine: false, url: `http://localhost:3000/video-call/files/${message!.id}` }]);

    const download = await downloadHandler(ctx, await req(consultantUserId, "https://app.test/x"), String(message!.id));
    expect(download.status).toBe(200);
    expect(download.headers.get("content-disposition")).toContain("attachment");
    expect(download.headers.get("content-disposition")).toContain("cv.pdf");
    expect(new Uint8Array(await download.arrayBuffer())).toEqual(PDF);
  });

  it("غريب أو زائر بلا دخول لا يعرض ولا يرفع ولا ينزّل", async () => {
    const { ctx } = ctxFor("10:00");
    const call = await getOrCreateVideoCall(ctx, made.booking.id);
    await upload(clientId, call.id, "cv.pdf", PDF, ctx);
    const [message] = await db.select().from(videoCallMessages);
    const stranger = (await createUser(db)).id;

    expect((await filesHandler(ctx, await req(stranger, "https://app.test/x"), String(call.id))).status).toBe(403);
    expect((await downloadHandler(ctx, await req(stranger, "https://app.test/x"), String(message!.id))).status).toBe(403);
    expect((await upload(stranger, call.id, "x.pdf", PDF, ctx)).status).toBe(403);
    expect((await filesHandler(ctx, await req(null, "https://app.test/x"), String(call.id))).status).toBe(401);
    expect(await db.select().from(videoCallMessages)).toHaveLength(1);
  });

  it("الملفات التنفيذية والمُنكَّرة والكبيرة تُرفض بـ 422", async () => {
    const { ctx } = ctxFor("10:00");
    const call = await getOrCreateVideoCall(ctx, made.booking.id);
    const text = (s: string) => new TextEncoder().encode(s);

    for (const [name, bytes] of [["shell.php", text("<?php echo 1;")], ["fake.pdf", text("<?php echo 1;")], ["empty.pdf", new Uint8Array()], ["noext", PDF]] as const) {
      const res = await upload(clientId, call.id, name, bytes, ctx);
      expect(res.status, name).toBe(422);
      expect((await res.json()).message).toContain("نوع الملف غير مسموح");
    }
    const big = new Uint8Array(10 * 1024 * 1024 + 1);
    big.set(PDF);
    const res = await upload(clientId, call.id, "big.pdf", big, ctx);
    expect(res.status).toBe(422);
    expect((await res.json()).message).toBe("حجم الملف يتجاوز 10 ميجابايت.");
    expect(await db.select().from(videoCallMessages)).toHaveLength(0);
    expect((ctx.store as MemoryStore).files.size).toBe(0);
  });

  it("إنهاء الجلسة عبر HTTP يحوّل إلى لوحة كل طرف", async () => {
    const { ctx } = ctxFor("10:10");
    const asConsultant = await endHandler(ctx, await req(consultantUserId, "https://app.test/x", { method: "POST" }), String(made.booking.id));
    expect(asConsultant.status).toBe(302);
    expect(new URL(asConsultant.headers.get("location")!).pathname).toBe("/consultant/dashboard");
  });
});
