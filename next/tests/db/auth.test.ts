import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import {
  EmailTakenError,
  authenticate,
  changePassword,
  findOrCreateAccount,
  findUserByResetToken,
  nameFromEmail,
  registerUser,
  requestPasswordReset,
  resendVerification,
  resetPassword,
  resolveAppleUser,
  resolveGoogleUser,
  verifyEmail,
} from "@/db/accounts";
import { consumeLoginCode, issueLoginCode } from "@/db/loginCodes";
import { clear, hit } from "@/db/rateLimit";
import { createSession, deleteExpiredSessions, destroySession, destroyUserSessions, getSessionUser } from "@/db/sessions";
import { loginCodes, sessions, users } from "@/db/schema";
import { addMinutes } from "@/lib/time";
import { limiters } from "@/lib/auth/rate-limit";
import { createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { hashPassword } from "@/lib/auth/password";

let db: Db;
let close: () => Promise<void>;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

const KEY = randomBytes(32);
const NOW = new Date("2026-10-01T09:00:00Z");
const userByEmail = async (email: string) => (await db.select().from(users).where(eq(users.email, email)))[0];

describe("رمز الدخول بالبريد (LoginCodeTest)", () => {
  it("يُخزَّن تجزئته فقط، ولا يظهر الرمز في القاعدة", async () => {
    const code = await issueLoginCode(db, "Sara@Example.com", "203.0.113.1", KEY, NOW);

    const [row] = await db.select().from(loginCodes);
    expect(code).toMatch(/^\d{6}$/);
    expect(row).toMatchObject({ email: "sara@example.com", ipAddress: "203.0.113.1", attempts: 0, consumedAt: null });
    expect(row!.codeHash).not.toContain(code);
    expect(row!.expiresAt).toEqual(addMinutes(NOW, 10));
  });

  it("الرمز الصحيح يُقبل مرة واحدة فقط", async () => {
    const code = await issueLoginCode(db, "a@x.com", null, KEY, NOW);

    expect(await consumeLoginCode(db, "a@x.com", code, KEY, NOW)).toBe(true);
    expect(await consumeLoginCode(db, "a@x.com", code, KEY, NOW)).toBe(false);
  });

  it("إرسالان متزامنان بنفس الرمز: ينجح واحد فقط", async () => {
    const code = await issueLoginCode(db, "a@x.com", null, KEY, NOW);
    const results = await Promise.all([consumeLoginCode(db, "a@x.com", code, KEY, NOW), consumeLoginCode(db, "a@x.com", code, KEY, NOW)]);

    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it("رمز خاطئ يفشل، وخمس محاولات تحرق الرمز حتى الصحيح بعدها", async () => {
    const code = await issueLoginCode(db, "a@x.com", null, KEY, NOW);
    const wrong = code === "000000" ? "111111" : "000000";

    for (let i = 0; i < 5; i++) expect(await consumeLoginCode(db, "a@x.com", wrong, KEY, NOW)).toBe(false);

    expect((await db.select().from(loginCodes))[0]!.attempts).toBe(5);
    expect(await consumeLoginCode(db, "a@x.com", code, KEY, NOW)).toBe(false);
  });

  it("رمز منتهي الصلاحية يُرفض", async () => {
    const code = await issueLoginCode(db, "a@x.com", null, KEY, NOW);

    expect(await consumeLoginCode(db, "a@x.com", code, KEY, addMinutes(NOW, 10))).toBe(false);
    expect(await consumeLoginCode(db, "a@x.com", code, KEY, addMinutes(NOW, 9))).toBe(true);
  });

  it("الأحدث فقط صالح", async () => {
    const first = await issueLoginCode(db, "a@x.com", null, KEY, NOW);
    const second = await issueLoginCode(db, "a@x.com", null, KEY, NOW);

    if (first !== second) expect(await consumeLoginCode(db, "a@x.com", first, KEY, NOW)).toBe(false);
    expect(await consumeLoginCode(db, "a@x.com", second, KEY, NOW)).toBe(true);
  });

  it("الرمز لا يصلح لبريد آخر، ويقبل مسافات وشرطات", async () => {
    const code = await issueLoginCode(db, "a@x.com", null, KEY, NOW);

    expect(await consumeLoginCode(db, "b@x.com", code, KEY, NOW)).toBe(false);
    expect(await consumeLoginCode(db, " A@X.com ", `${code.slice(0, 3)} - ${code.slice(3)}`, KEY, NOW)).toBe(true);
  });

  it("بريد بلا رمز مطلوب يُرفض", async () => {
    expect(await consumeLoginCode(db, "nobody@x.com", "123456", KEY, NOW)).toBe(false);
  });
});

describe("الحسابات", () => {
  it("بريد جديد يُنشأ له عميل موثّق باسم من البريد", async () => {
    const user = await findOrCreateAccount(db, "Sara.Ali@Example.com", null, NOW);

    expect(user).toMatchObject({ email: "sara.ali@example.com", name: "Sara Ali", role: "client", emailVerifiedAt: NOW });
  });

  it("الحساب الموجود يُعاد بدوره، وغير الموثّق يصير موثّقًا", async () => {
    const existing = await createUser(db, { email: "c@x.com", role: "counselor", emailVerifiedAt: null, verificationToken: "t" });

    const user = await findOrCreateAccount(db, "C@x.com", null, NOW);

    expect(user).toMatchObject({ id: existing.id, role: "counselor", emailVerifiedAt: NOW, verificationToken: null });
  });

  it("طلبان متزامنان لنفس البريد ينتجان حسابًا واحدًا", async () => {
    const [a, b] = await Promise.all([findOrCreateAccount(db, "race@x.com"), findOrCreateAccount(db, "race@x.com")]);

    expect(a.id).toBe(b.id);
    expect(await db.select().from(users)).toHaveLength(1);
  });

  it("الاسم من البريد", () => {
    expect(nameFromEmail("sara.ali_x-y+z@e.com")).toBe("Sara Ali X Y Z");
    expect(nameFromEmail("@e.com")).toBe("عميل");
  });

  it("الأدمن والمستشار يحتفظان بدورهما عند الدخول بالرمز", async () => {
    await createUser(db, { email: "boss@x.com", role: "admin" });
    expect((await findOrCreateAccount(db, "boss@x.com")).role).toBe("admin");
  });
});

describe("Google (SocialLoginTest)", () => {
  const profile = { id: "g-1", email: "s@x.com", name: "سارة", emailVerified: true };

  it("ينشئ عميلًا موثّقًا بالاسم من Google", async () => {
    expect(await resolveGoogleUser(db, profile, NOW)).toMatchObject({ email: "s@x.com", name: "سارة", googleId: "g-1", role: "client", emailVerifiedAt: NOW });
  });

  it("يربط حسابًا موجودًا بالبريد ويحتفظ بدوره", async () => {
    const existing = await createUser(db, { email: "s@x.com", role: "counselor" });

    expect(await resolveGoogleUser(db, profile, NOW)).toMatchObject({ id: existing.id, role: "counselor", googleId: "g-1" });
    expect(await db.select().from(users)).toHaveLength(1);
  });

  it("يجد الحساب بمعرّف Google حتى لو تغيّر البريد", async () => {
    const existing = await createUser(db, { email: "old@x.com", googleId: "g-1" });

    expect((await resolveGoogleUser(db, { ...profile, email: "new@x.com" }, NOW)).id).toBe(existing.id);
    expect(await db.select().from(users)).toHaveLength(1);
  });
});

describe("Apple (SocialLoginTest)", () => {
  const claims = { sub: "ap-1", email: "s@x.com", email_verified: "true" };

  it("ينشئ حسابًا بالاسم الذي يصل في أول دخول فقط", async () => {
    expect(await resolveAppleUser(db, claims, "سارة علي", NOW)).toMatchObject({ name: "سارة علي", appleId: "ap-1", emailVerifiedAt: NOW });
  });

  it("حساب مربوط يدخل بمعرّف Apple بدون بريد", async () => {
    const linked = await createUser(db, { appleId: "ap-1" });
    expect((await resolveAppleUser(db, { sub: "ap-1" }, null, NOW))?.id).toBe(linked.id);
  });

  it("حساب جديد بدون بريد موثّق يُرفض ولا يُنشأ شيء", async () => {
    expect(await resolveAppleUser(db, { sub: "ap-2", email: "x@x.com", email_verified: "false" }, null, NOW)).toBeNull();
    expect(await resolveAppleUser(db, { sub: "ap-3" }, null, NOW)).toBeNull();
    expect(await db.select().from(users)).toHaveLength(0);
  });
});

describe("التسجيل وتفعيل البريد", () => {
  const input = { name: " سارة ", email: "Sara@Example.com", phone: "0500000000", password: "كلمة-سر-قوية" };

  it("ينشئ عميلًا غير موثّق ويعيد رمز التفعيل، ولا يخزن الرمز نفسه", async () => {
    const { user, verificationToken } = await registerUser(db, input, NOW);

    expect(user).toMatchObject({ name: "سارة", email: "sara@example.com", role: "client", emailVerifiedAt: null });
    expect(user.verificationToken).not.toBe(verificationToken);
    expect(user.password).not.toContain("كلمة");
  });

  it("بريد مكرر (حتى بحالة أحرف مختلفة) يرفض", async () => {
    await registerUser(db, input, NOW);
    await expect(registerUser(db, { ...input, email: "SARA@example.com" }, NOW)).rejects.toBeInstanceOf(EmailTakenError);
  });

  it("كلمة مرور قصيرة ترفض", async () => {
    await expect(registerUser(db, { ...input, password: "123" }, NOW)).rejects.toThrow();
  });

  it("رابط التفعيل يعمل مرة واحدة خلال 24 ساعة", async () => {
    const { verificationToken } = await registerUser(db, input, NOW);

    expect(await verifyEmail(db, "wrong", NOW)).toBe(false);
    expect(await verifyEmail(db, verificationToken, addMinutes(NOW, 24 * 60 + 1))).toBe(false);
    expect(await verifyEmail(db, verificationToken, addMinutes(NOW, 60))).toBe(true);
    expect(await verifyEmail(db, verificationToken, addMinutes(NOW, 61))).toBe(false);
    expect((await userByEmail("sara@example.com"))?.emailVerifiedAt).not.toBeNull();
  });

  it("إعادة الإرسال تعطي رمزًا جديدًا يُبطل القديم، ولا تعمل لحساب مفعّل", async () => {
    const { verificationToken: old } = await registerUser(db, input, NOW);
    const again = await resendVerification(db, "sara@example.com", NOW);

    expect(again).not.toBeNull();
    expect(await verifyEmail(db, old, NOW)).toBe(false);
    expect(await verifyEmail(db, again!.verificationToken, NOW)).toBe(true);
    expect(await resendVerification(db, "sara@example.com", NOW)).toBeNull();
    expect(await resendVerification(db, "nobody@example.com", NOW)).toBeNull();
  });
});

describe("الدخول بكلمة المرور", () => {
  const input = { name: "سارة", email: "sara@example.com", phone: "05", password: "كلمة-سر-قوية" };

  it("صحيح بعد التفعيل، بدون حساسية لحالة البريد", async () => {
    const { verificationToken } = await registerUser(db, input, NOW);
    await verifyEmail(db, verificationToken, NOW);

    expect(await authenticate(db, "SARA@example.com", input.password)).toMatchObject({ ok: true });
  });

  it("عميل غير مفعّل يُطلب منه التفعيل", async () => {
    await registerUser(db, input, NOW);
    expect(await authenticate(db, input.email, input.password)).toEqual({ ok: false, reason: "unverified", email: input.email });
  });

  it("المستشار غير الموثّق بالبريد يدخل (القاعدة للعملاء فقط)", async () => {
    await createUser(db, { email: "c@x.com", role: "counselor", emailVerifiedAt: null, password: await hashPassword("pass-12345") });
    expect(await authenticate(db, "c@x.com", "pass-12345")).toMatchObject({ ok: true });
  });

  it("كلمة مرور من الموقع القديم (bcrypt من Laravel) تعمل ثم تُرقّى إلى هاشنا", async () => {
    const legacy = "$2y$10$CAEF7WRuWHL34kTl9JgNeeBf2REuFAQagIrnRMgDj/C464e/7aJ/W";
    const user = await createUser(db, { email: "old@x.com", emailVerifiedAt: NOW, password: legacy });

    expect(await authenticate(db, "old@x.com", "خاطئة")).toEqual({ ok: false, reason: "invalid" });
    expect((await db.select().from(users).where(eq(users.id, user.id)))[0]!.password).toBe(legacy);

    expect(await authenticate(db, "old@x.com", "كلمة-قديمة-12")).toMatchObject({ ok: true });
    const [after] = await db.select().from(users).where(eq(users.id, user.id));
    expect(after!.password.startsWith("scrypt$")).toBe(true);
    expect(await authenticate(db, "old@x.com", "كلمة-قديمة-12")).toMatchObject({ ok: true });
  });

  it("كلمة خاطئة وبريد مجهول يعطيان نفس الرد", async () => {
    await createUser(db, { email: "a@x.com", emailVerifiedAt: NOW, password: await hashPassword("pass-12345") });

    expect(await authenticate(db, "a@x.com", "nope")).toEqual({ ok: false, reason: "invalid" });
    expect(await authenticate(db, "ghost@x.com", "nope")).toEqual({ ok: false, reason: "invalid" });
  });
});

describe("استعادة كلمة المرور", () => {
  async function account() {
    return createUser(db, { email: "a@x.com", emailVerifiedAt: NOW, password: await hashPassword("old-password") });
  }

  it("بريد مجهول لا يرجع شيئًا", async () => {
    expect(await requestPasswordReset(db, "ghost@x.com", NOW)).toBeNull();
  });

  it("الرابط صالح ساعة، ويغيّر كلمة المرور ويسجّل الخروج من كل الأجهزة", async () => {
    const user = await account();
    const { token } = (await requestPasswordReset(db, "A@x.com", NOW))!;
    await createSession(db, { userId: user.id }, NOW);

    expect(await findUserByResetToken(db, token, addMinutes(NOW, 59))).not.toBeNull();
    expect(await findUserByResetToken(db, token, addMinutes(NOW, 61))).toBeNull();

    expect(await resetPassword(db, "a@x.com", token, "new-password", addMinutes(NOW, 10))).toBe(true);
    expect(await authenticate(db, "a@x.com", "new-password")).toMatchObject({ ok: true });
    expect(await authenticate(db, "a@x.com", "old-password")).toMatchObject({ ok: false });
    expect(await db.select().from(sessions)).toHaveLength(0);
    expect((await userByEmail("a@x.com"))?.passwordChangedAt).not.toBeNull();
  });

  it("الرابط يعمل مرة واحدة ومع بريده فقط وبكلمة قوية", async () => {
    await account();
    await createUser(db, { email: "b@x.com" });
    const { token } = (await requestPasswordReset(db, "a@x.com", NOW))!;

    expect(await resetPassword(db, "b@x.com", token, "new-password", NOW)).toBe(false);
    expect(await resetPassword(db, "a@x.com", token, "short", NOW)).toBe(false);
    expect(await resetPassword(db, "a@x.com", token, "new-password", NOW)).toBe(true);
    expect(await resetPassword(db, "a@x.com", token, "another-pass", NOW)).toBe(false);
  });

  it("تغيير كلمة المرور وأنت مسجّل يُبقي هذا الجهاز فقط", async () => {
    const user = await account();
    const current = await createSession(db, { userId: user.id }, NOW);
    const other = await createSession(db, { userId: user.id }, NOW);

    await changePassword(db, user.id, "brand-new-pass", current.token, NOW);

    expect(await getSessionUser(db, current.token, NOW)).not.toBeNull();
    expect(await getSessionUser(db, other.token, NOW)).toBeNull();
  });
});

describe("الجلسات", () => {
  it("الكوكي يحمل الرمز والقاعدة تحمل تجزئته فقط", async () => {
    const user = await createUser(db);
    const { token } = await createSession(db, { userId: user.id, ip: "1.2.3.4", userAgent: "UA" }, NOW);

    const [row] = await db.select().from(sessions);
    expect(row!.id).not.toBe(token);
    expect(row!.id).toHaveLength(64);
    expect((await getSessionUser(db, token, NOW))?.id).toBe(user.id);
  });

  it("المجهول والفارغ والمنتهي لا يدخلون", async () => {
    const user = await createUser(db);
    const short = await createSession(db, { userId: user.id }, NOW);
    const remembered = await createSession(db, { userId: user.id, remember: true }, NOW);

    expect(await getSessionUser(db, undefined, NOW)).toBeNull();
    expect(await getSessionUser(db, "forged", NOW)).toBeNull();
    expect(await getSessionUser(db, short.token, addMinutes(NOW, 11 * 60))).not.toBeNull();
    expect(await getSessionUser(db, short.token, addMinutes(NOW, 12 * 60 + 1))).toBeNull();
    expect(await getSessionUser(db, remembered.token, addMinutes(NOW, 29 * 24 * 60))).not.toBeNull();
    expect(await getSessionUser(db, remembered.token, addMinutes(NOW, 31 * 24 * 60))).toBeNull();
  });

  it("تسجيل الخروج يلغي الجلسة، وحذف المنتهية ينظّف", async () => {
    const user = await createUser(db);
    const a = await createSession(db, { userId: user.id }, NOW);
    await createSession(db, { userId: user.id }, addMinutes(NOW, -24 * 60));

    await destroySession(db, a.token);
    expect(await getSessionUser(db, a.token, NOW)).toBeNull();

    await deleteExpiredSessions(db, NOW);
    expect(await db.select().from(sessions)).toHaveLength(0);
  });

  it("إلغاء كل الجلسات يستثني الحالية عند الطلب", async () => {
    const user = await createUser(db);
    const keep = await createSession(db, { userId: user.id }, NOW);
    await createSession(db, { userId: user.id }, NOW);

    await destroyUserSessions(db, user.id, keep.token);

    expect(await db.select().from(sessions)).toHaveLength(1);
    expect(await getSessionUser(db, keep.token, NOW)).not.toBeNull();
  });

  it("حذف المستخدم يحذف جلساته", async () => {
    const user = await createUser(db);
    await createSession(db, { userId: user.id }, NOW);
    await db.delete(users).where(eq(users.id, user.id));
    expect(await db.select().from(sessions)).toHaveLength(0);
  });
});

describe("تحديد المعدل", () => {
  const rules = limiters.loginCode("a@x.com", "1.2.3.4");

  it("3 طلبات في الدقيقة لكل بريد ثم الرابع مرفوض مع مدة الانتظار", async () => {
    for (let i = 0; i < 3; i++) expect(await hit(db, rules, NOW)).toEqual({ allowed: true });

    expect(await hit(db, rules, NOW)).toEqual({ allowed: false, retryAfterSeconds: 60 });
    expect(await hit(db, rules, addMinutes(NOW, 0.5))).toEqual({ allowed: false, retryAfterSeconds: 30 });
  });

  it("النافذة تتجدد بعد دقيقة", async () => {
    for (let i = 0; i < 4; i++) await hit(db, rules, NOW);
    expect(await hit(db, rules, addMinutes(NOW, 1))).toEqual({ allowed: true });
  });

  it("بريد آخر من نفس العنوان لا يتأثر بحد البريد (لكن يحسب في حد الـ IP)", async () => {
    for (let i = 0; i < 4; i++) await hit(db, rules, NOW);
    expect(await hit(db, limiters.loginCode("b@x.com", "1.2.3.4"), NOW)).toEqual({ allowed: true });
  });

  it("حد الـ IP: 20 في الساعة عبر بريدات مختلفة", async () => {
    for (let i = 0; i < 20; i++) expect(await hit(db, limiters.loginCode(`u${i}@x.com`, "9.9.9.9"), NOW)).toEqual({ allowed: true });

    const blocked = await hit(db, limiters.loginCode("u21@x.com", "9.9.9.9"), NOW);
    expect(blocked).toEqual({ allowed: false, retryAfterSeconds: 3600 });
  });

  it("الدخول: 5 في الدقيقة لكل IP، و clear يصفّر", async () => {
    const login = limiters.login("5.5.5.5");
    for (let i = 0; i < 5; i++) await hit(db, login, NOW);
    expect((await hit(db, login, NOW)).allowed).toBe(false);

    await clear(db, login);
    expect((await hit(db, login, NOW)).allowed).toBe(true);
  });

  it("طلبات متزامنة لا تتجاوز الحد", async () => {
    const results = await Promise.all(Array.from({ length: 8 }, () => hit(db, limiters.login("7.7.7.7"), NOW)));
    expect(results.filter((r) => r.allowed)).toHaveLength(5);
  });
});
