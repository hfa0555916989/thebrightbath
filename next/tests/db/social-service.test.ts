import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db";
import { sessions, users } from "@/db/schema";
import { nonceFromState } from "@/lib/auth/apple";
import { appleStart, appleCallback, googleCallback, googleStart } from "@/services/social";
import { createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { fakeApple, hashNonce, newP8 } from "../helpers/apple";
import { makeCtx } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

process.env.APP_URL = "https://thebrightbath.com";
const visitor = { ip: "10.0.0.1" };
const NOW_S = 1_800_000_000;
const ctx = (fetchFn?: typeof fetch) => ({ ...makeCtx(db, { now: () => new Date(NOW_S * 1000) }), ...(fetchFn && { fetch: fetchFn }) });

describe("Google", () => {
  const config = { clientId: "id", clientSecret: "secret" };
  const reply = (info: Record<string, unknown>) =>
    (async (url: string) => (String(url).includes("token") ? Response.json({ access_token: "at" }) : Response.json(info))) as unknown as typeof fetch;

  it("معطّل بدون مفاتيح", async () => {
    expect(googleStart({})).toEqual({ disabled: true });
    expect(await googleCallback(ctx(), {}, { code: "c", state: "s" }, "s", visitor)).toEqual({ disabled: true });
  });

  it("يبدأ بحالة عشوائية ورابط رجوع من مسارات الموقع", () => {
    const start = googleStart(config);
    if ("disabled" in start) throw new Error("disabled");
    const url = new URL(start.redirect);
    expect(url.searchParams.get("redirect_uri")).toBe("https://thebrightbath.com/auth/google/callback");
    expect(url.searchParams.get("state")).toBe(start.state);
    expect(start.state.length).toBeGreaterThan(20);
  });

  it("ينشئ الحساب ويفتح جلسة طويلة ويوجّه إلى اللوحة", async () => {
    const out = await googleCallback(ctx(reply({ sub: "g1", email: "s@x.com", email_verified: true, name: "سارة" })), config, { code: "c", state: "st" }, "st", visitor);
    expect(out).toMatchObject({ redirect: "/dashboard" });
    expect("session" in out && out.session?.token).toBeTruthy();
    expect(await db.select().from(users)).toHaveLength(1);
    expect(await db.select().from(sessions)).toHaveLength(1);
  });

  it("يرفض state غير مطابقة أو مفقودة بدون أي اتصال", async () => {
    let called = false;
    const spy = (async () => { called = true; return Response.json({}); }) as unknown as typeof fetch;
    for (const [state, cookie] of [["a", "b"], [null, "b"], ["a", undefined]] as const) {
      const out = await googleCallback(ctx(spy), config, { code: "c", state }, cookie, visitor);
      expect(out).toMatchObject({ redirect: "/auth/access", flash: { error: expect.stringContaining("Google") } });
    }
    expect(called).toBe(false);
    expect(await db.select().from(users)).toHaveLength(0);
  });

  it("إلغاء المستخدم أو بريد غير موثّق", async () => {
    expect(await googleCallback(ctx(), config, { error: "access_denied", state: "s" }, "s", visitor)).toMatchObject({ flash: { error: expect.stringContaining("تم إلغاء") } });
    const out = await googleCallback(ctx(reply({ sub: "g1", email: "s@x.com", email_verified: false })), config, { code: "c", state: "s" }, "s", visitor);
    expect(out).toMatchObject({ flash: { error: "حساب Google هذا لا يحتوي على بريد إلكتروني موثّق." } });
    expect(await db.select().from(users)).toHaveLength(0);
  });

  it("المستشار يدخل إلى لوحته", async () => {
    await createUser(db, { email: "c@x.com", role: "counselor" });
    const out = await googleCallback(ctx(reply({ sub: "g2", email: "c@x.com", email_verified: true })), config, { code: "c", state: "s" }, "s", visitor);
    expect(out).toMatchObject({ redirect: "/consultant/dashboard" });
  });
});

describe("Apple", () => {
  const { pem } = newP8();
  const config = { clientId: "com.example.web", teamId: "TEAM123", keyId: "KEY123", privateKey: pem };
  const apple = fakeApple();
  const c = ctx();

  const stateAndNonce = () => {
    const start = appleStart(config, c.key, NOW_S);
    if ("disabled" in start) throw new Error("disabled");
    const state = new URL(start.redirect).searchParams.get("state")!;
    return { state, nonce: nonceFromState(state, c.key, NOW_S)! };
  };
  const idToken = (nonce: string, over: Record<string, unknown> = {}) =>
    apple.idToken({ iss: "https://appleid.apple.com", aud: config.clientId, sub: "ap-1", nonce: hashNonce(nonce), email: "s@x.com", email_verified: "true", exp: NOW_S + 600, ...over });
  const tokenEndpoint = (token: string) => (async () => Response.json({ id_token: token })) as unknown as typeof fetch;

  it("معطّل بدون المفاتيح", async () => {
    expect(appleStart({}, c.key, NOW_S)).toEqual({ disabled: true });
    expect(await appleCallback(c, {}, { state: "x", code: "y" }, visitor)).toEqual({ disabled: true });
  });

  it("دخول ناجح ينشئ الحساب بالاسم القادم من Apple", async () => {
    const { state, nonce } = stateAndNonce();
    const out = await appleCallback(ctx(tokenEndpoint(idToken(nonce))), config, { state, code: "c", user: JSON.stringify({ name: { firstName: "سارة", lastName: "علي" } }) }, visitor, { keys: async () => apple.jwks });
    expect(out).toMatchObject({ redirect: "/dashboard" });
    expect((await db.select().from(users))[0]).toMatchObject({ name: "سارة علي", appleId: "ap-1" });
  });

  it("state مزوّرة أو قديمة أو إلغاء المستخدم", async () => {
    const { state } = stateAndNonce();
    for (const form of [{ state: "forged", code: "c" }, { state, code: "" }, { state, code: "c", error: "user_cancelled_authorize" }]) {
      expect(await appleCallback(c, config, form, visitor, { keys: async () => apple.jwks })).toMatchObject({ redirect: "/auth/access", flash: { error: expect.stringContaining("Apple") } });
    }
    const old = { ...c, now: () => new Date((NOW_S + 3600) * 1000) };
    expect(await appleCallback(old, config, { state, code: "c" }, visitor, { keys: async () => apple.jwks })).toMatchObject({ flash: { error: expect.stringContaining("تم إلغاء") } });
  });

  it("رمز بنونس مختلف يُرفض", async () => {
    const { state } = stateAndNonce();
    const out = await appleCallback(ctx(tokenEndpoint(idToken("other-nonce"))), config, { state, code: "c" }, visitor, { keys: async () => apple.jwks, log: { warn: () => {} } });
    expect(out).toMatchObject({ flash: { error: "تعذر التحقق من الدخول بحساب Apple. حاول مرة أخرى." } });
    expect(await db.select().from(users)).toHaveLength(0);
  });

  it("بدون بريد موثّق لحساب جديد", async () => {
    const { state, nonce } = stateAndNonce();
    const out = await appleCallback(ctx(tokenEndpoint(idToken(nonce, { email: undefined, email_verified: undefined }))), config, { state, code: "c" }, visitor, { keys: async () => apple.jwks });
    expect(out).toMatchObject({ flash: { error: expect.stringContaining("بريدًا إلكترونيًا موثّقًا") } });
  });
});
