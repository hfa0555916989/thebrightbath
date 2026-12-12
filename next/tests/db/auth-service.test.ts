import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { registerUser, verifyEmail } from "@/db/accounts";
import { loginCodes, sessions, users } from "@/db/schema";
import { hashPassword } from "@/lib/auth/password";
import * as auth from "@/services/auth";
import { createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

process.env.APP_URL = "https://thebrightbath.com";
const visitor = (over: Partial<auth.Visitor> = {}): auth.Visitor => ({ ip: "10.0.0.1", turnstile: {}, ...over });
const ctx = () => makeCtx(db);

const account = async (over: Partial<typeof users.$inferInsert> = {}) =>
  createUser(db, { password: await hashPassword("password123"), emailVerifiedAt: new Date(), ...over });

describe("تسجيل الدخول", () => {
  it("يفتح جلسة ويوجّه كل دور إلى لوحته", async () => {
    for (const [role, to] of [["admin", "/control-panel/dashboard"], ["counselor", "/consultant"], ["client", "/dashboard"]] as const) {
      const user = await account({ role });
      const out = await auth.login(ctx(), { email: user.email, password: "password123" }, visitor());
      expect(out.session?.token).toBeTruthy();
      expect(out.redirect.startsWith("/")).toBe(true);
      expect(out.redirect, role).toContain(to.split("/")[1]!);
    }
  });

  it("رسالة واحدة لكلمة مرور خاطئة وبريد غير موجود", async () => {
    const user = await account();
    const wrong = await auth.login(ctx(), { email: user.email, password: "nope-nope" }, visitor({ ip: "10.0.0.2" }));
    const unknown = await auth.login(ctx(), { email: "ghost@example.test", password: "nope-nope" }, visitor({ ip: "10.0.0.3" }));
    expect(wrong.session).toBeUndefined();
    expect(wrong.flash?.errors).toEqual({ email: "البيانات المدخلة غير صحيحة." });
    expect(unknown.flash).toEqual(wrong.flash?.errors ? { errors: wrong.flash.errors, old: { email: "ghost@example.test" } } : undefined);
    expect(await db.select().from(sessions)).toHaveLength(0);
  });

  it("لا تُحفظ كلمة المرور في المدخلات القديمة", async () => {
    const out = await auth.login(ctx(), { email: "bad", password: "secret-value" }, visitor());
    expect(out.flash?.errors?.email).toBe("صيغة البريد الإلكتروني غير صحيحة");
    expect(JSON.stringify(out.flash)).not.toContain("secret-value");
  });

  it("العميل غير المفعّل يُعرض عليه إعادة إرسال رابط التفعيل", async () => {
    const user = await account({ emailVerifiedAt: null });
    const out = await auth.login(ctx(), { email: user.email, password: "password123" }, visitor());
    expect(out.session).toBeUndefined();
    expect(out.flash).toMatchObject({ show_resend: true, unverified_email: user.email, errors: { email: expect.stringContaining("تفعيل") } });
  });

  it("المستشار غير المفعّل يدخل (التفعيل للعملاء فقط)", async () => {
    const user = await account({ role: "counselor", emailVerifiedAt: null });
    expect((await auth.login(ctx(), { email: user.email, password: "password123" }, visitor())).session).toBeDefined();
  });

  it("يعود إلى الصفحة المقصودة، ويرفض الروابط الخارجية", async () => {
    const user = await account();
    const form = { email: user.email, password: "password123" };
    expect((await auth.login(ctx(), form, visitor({ intended: "/consultations/5" }))).redirect).toBe("/consultations/5");
    expect((await auth.login(ctx(), form, visitor({ intended: "https://evil.example" }))).redirect).toBe("/dashboard");
    expect((await auth.login(ctx(), form, visitor({ intended: "//evil.example" }))).redirect).toBe("/dashboard");
  });

  it("«تذكرني» تطيل الجلسة", async () => {
    const user = await account();
    const form = { email: user.email, password: "password123" };
    const short = await auth.login(ctx(), form, visitor());
    const long = await auth.login(ctx(), { ...form, remember: "on" }, visitor());
    expect(long.session!.expiresAt.getTime()).toBeGreaterThan(short.session!.expiresAt.getTime() + 24 * 3600_000);
  });

  it("يوقف المحاولات بعد 5 في الدقيقة من نفس العنوان", async () => {
    const user = await account();
    const form = { email: user.email, password: "wrong-wrong" };
    for (let i = 0; i < 5; i++) await auth.login(ctx(), form, visitor());
    const blocked = await auth.login(ctx(), { email: user.email, password: "password123" }, visitor());
    expect(blocked.session).toBeUndefined();
    expect(blocked.flash?.errors?.email).toContain("محاولات كثيرة");
  });

  it("يطلب التحقق من الروبوت عند تفعيل Turnstile", async () => {
    const user = await account();
    const config = { siteKey: "s", secretKey: "k" };
    const base = { ...ctx(), fetch: async () => Response.json({ success: false }) };
    const form = { email: user.email, password: "password123" };
    expect((await auth.login(base, form, visitor({ turnstile: config }))).flash?.errors?.["cf-turnstile-response"]).toBeTruthy();
    expect((await auth.login(base, { ...form, "cf-turnstile-response": "tok" }, visitor({ turnstile: config, ip: "10.0.0.9" }))).session).toBeUndefined();

    const ok = { ...ctx(), fetch: async () => Response.json({ success: true }) };
    expect((await auth.login(ok, { ...form, "cf-turnstile-response": "tok" }, visitor({ turnstile: config, ip: "10.0.0.8" }))).session).toBeDefined();
  });
});

describe("إنشاء حساب", () => {
  const valid = { name: "سارة", email: "Sara@Example.test", phone: "0500000000", password: "password123", password_confirmation: "password123", terms: "on" };

  it("ينشئ عميلًا غير مفعّل ويرسل رسالة الترحيب برابط التفعيل", async () => {
    const c = ctx();
    const out = await auth.register(c, valid, visitor());
    expect(out.redirect).toBe("/auth/access");
    expect(out.flash?.success).toContain("تم إنشاء حسابك");
    expect(out.session).toBeUndefined();

    const [user] = await db.select().from(users).where(eq(users.email, "sara@example.test"));
    expect(user).toMatchObject({ role: "client", emailVerifiedAt: null });
    expect(user!.password).not.toContain("password123");

    const [mail] = c.notifier.of("welcome");
    expect(mail!.to).toBe("sara@example.test");
    expect(mail!.verificationUrl).toMatch(/^https:\/\/thebrightbath\.com\/verify-email\/[\w-]{40,}$/);
  });

  it("يرفض البيانات الناقصة برسائل عربية ولا يحفظ كلمة المرور", async () => {
    const out = await auth.register(ctx(), { name: "", email: "x", phone: "", password: "123", password_confirmation: "456", terms: "" }, visitor());
    expect(Object.keys(out.flash!.errors!).sort()).toEqual(["email", "name", "password", "phone", "terms"]);
    expect(out.flash!.errors!.terms).toBe("يجب الموافقة على الشروط والأحكام");
    expect(JSON.stringify(out.flash)).not.toContain("456");
    expect(await db.select().from(users)).toHaveLength(0);
  });

  it("كلمتا المرور يجب أن تتطابقا", async () => {
    const out = await auth.register(ctx(), { ...valid, password_confirmation: "different123" }, visitor());
    expect(out.flash?.errors?.password).toBe("كلمة المرور غير متطابقة");
  });

  it("لا يسمح بتكرار البريد (بغض النظر عن حالة الأحرف)", async () => {
    await auth.register(ctx(), valid, visitor());
    const again = await auth.register(ctx(), { ...valid, email: "SARA@example.test" }, visitor());
    expect(again.flash?.errors?.email).toBe("البريد الإلكتروني مسجل مسبقاً");
    expect(await db.select().from(users)).toHaveLength(1);
  });

  it("لا ينهار التسجيل إن تعذّر إرسال البريد", async () => {
    const c = ctx();
    c.notifier.send = async () => { throw new Error("resend down"); };
    const out = await auth.register(c, valid, visitor());
    expect(out.flash?.success).toBeTruthy();
    expect(await db.select().from(users)).toHaveLength(1);
  });
});

describe("تفعيل البريد", () => {
  it("الرابط الصحيح يفعّل الحساب ثم يمكن الدخول", async () => {
    const { verificationToken } = await registerUser(db, { name: "A", email: "a@example.test", phone: "1", password: "password123" });
    const out = await auth.confirmEmail(ctx(), verificationToken);
    expect(out).toMatchObject({ redirect: "/auth/access", flash: { success: expect.stringContaining("تفعيل حسابك") } });
    expect((await auth.login(ctx(), { email: "a@example.test", password: "password123" }, visitor())).session).toBeDefined();
  });

  it("رابط خاطئ أو مستخدم مسبقًا مرفوض", async () => {
    const { verificationToken } = await registerUser(db, { name: "A", email: "a@example.test", phone: "1", password: "password123" });
    expect((await auth.confirmEmail(ctx(), "wrong")).flash?.error).toContain("غير صالح");
    await verifyEmail(db, verificationToken);
    expect((await auth.confirmEmail(ctx(), verificationToken)).flash?.error).toContain("غير صالح");
  });

  it("إعادة الإرسال تُنشئ رابطًا جديدًا للحساب غير المفعّل فقط", async () => {
    const { verificationToken } = await registerUser(db, { name: "A", email: "a@example.test", phone: "1", password: "password123" });
    const c = ctx();
    const out = await auth.resendActivation(c, { email: "A@example.test" }, "/auth/access");
    expect(out.flash?.success).toContain("تم إرسال");
    const url = c.notifier.of("welcome")[0]!.verificationUrl;
    expect(url).not.toContain(verificationToken);

    await auth.confirmEmail(c, url.split("/").pop()!);
    expect((await auth.resendActivation(c, { email: "a@example.test" }, "/auth/access")).flash?.error).toContain("مُفعّل مسبقاً");
    expect(c.notifier.of("welcome")).toHaveLength(1);
  });
});

describe("الدخول برمز البريد", () => {
  it("يرسل الرمز ويتذكر البريد", async () => {
    const c = ctx();
    const out = await auth.sendLoginCode(c, { email: " New@Example.test " }, visitor());
    expect(out).toMatchObject({ redirect: "/auth/code/verify", loginEmail: "new@example.test" });
    const [mail] = c.notifier.of("login_code");
    expect(mail).toMatchObject({ to: "new@example.test", minutes: 10 });
    expect(mail!.code).toMatch(/^\d{6}$/);
  });

  it("الرمز الصحيح ينشئ الحساب عند أول دخول ويفتح جلسة طويلة", async () => {
    const c = ctx();
    await auth.sendLoginCode(c, { email: "new@example.test" }, visitor());
    const code = c.notifier.of("login_code")[0]!.code;

    const out = await auth.verifyLoginCode(c, "new@example.test", { code: ` ${code.slice(0, 3)} ${code.slice(3)} ` }, visitor());
    expect(out).toMatchObject({ redirect: "/dashboard", loginEmail: null });
    expect(out.session?.token).toBeTruthy();
    const [user] = await db.select().from(users).where(eq(users.email, "new@example.test"));
    expect(user).toMatchObject({ role: "client" });
    expect(user!.emailVerifiedAt).not.toBeNull();

    // a code works once
    const replay = await auth.verifyLoginCode(c, "new@example.test", { code }, visitor({ ip: "10.0.0.7" }));
    expect(replay.session).toBeUndefined();
  });

  describe("أول مدير (ADMIN_EMAIL)", () => {
    const signIn = async (email: string) => {
      const c = ctx();
      await auth.sendLoginCode(c, { email }, visitor({ ip: `10.1.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` }));
      const code = c.notifier.of("login_code").at(-1)!.code;
      return auth.verifyLoginCode(c, email, { code }, visitor());
    };
    const roleOf = async (email: string) => (await db.select().from(users).where(eq(users.email, email)))[0]?.role;
    const withAdminEmail = async (value: string | undefined, run: () => Promise<void>) => {
      const before = process.env.ADMIN_EMAIL;
      if (value === undefined) delete process.env.ADMIN_EMAIL;
      else process.env.ADMIN_EMAIL = value;
      try {
        await run();
      } finally {
        if (before === undefined) delete process.env.ADMIN_EMAIL;
        else process.env.ADMIN_EMAIL = before;
      }
    };

    it("البريد المحدد يصير مديرًا ويُوجَّه للوحة الإدارة (بغض النظر عن حالة الأحرف)", () =>
      withAdminEmail(" Owner@Example.test ", async () => {
        const out = await signIn("owner@example.test");
        expect(out.redirect).toBe("/control-panel");
        expect(await roleOf("owner@example.test")).toBe("admin");
      }));

    it("بريد آخر يبقى عميلًا، ولا يعمل بدون المتغير", async () => {
      await withAdminEmail("owner@example.test", async () => {
        await signIn("other@example.test");
        expect(await roleOf("other@example.test")).toBe("client");
      });
      await withAdminEmail(undefined, async () => {
        await signIn("owner@example.test");
        expect(await roleOf("owner@example.test")).toBe("client");
      });
    });

    it("لا يعمل إن وُجد مدير آخر، ولا يخفض مديرًا", () =>
      withAdminEmail("owner@example.test", async () => {
        await createUser(db, { role: "admin", email: "boss@example.test" });
        await signIn("owner@example.test");
        expect(await roleOf("owner@example.test")).toBe("client");
        expect((await signIn("boss@example.test")).redirect).toBe("/control-panel");
        expect(await roleOf("boss@example.test")).toBe("admin");
      }));
  });

  it("رمز خاطئ، وبدون بريد محفوظ يعود إلى البداية", async () => {
    const c = ctx();
    await auth.sendLoginCode(c, { email: "new@example.test" }, visitor());
    const wrong = await auth.verifyLoginCode(c, "new@example.test", { code: "000000" }, visitor());
    expect(wrong.session).toBeUndefined();
    expect(wrong.flash?.errors?.code).toContain("غير صحيح");

    expect(await auth.verifyLoginCode(c, undefined, { code: "123456" }, visitor())).toMatchObject({ redirect: "/auth/code", flash: { error: expect.stringContaining("انتهت") } });
  });

  it("لا يرسل أكثر من 3 رموز في الدقيقة لنفس البريد", async () => {
    const c = ctx();
    for (let i = 0; i < 3; i++) await auth.sendLoginCode(c, { email: "x@example.test" }, visitor({ ip: `10.1.0.${i}` }));
    const blocked = await auth.sendLoginCode(c, { email: "x@example.test" }, visitor({ ip: "10.1.0.9" }));
    expect(blocked.flash?.errors?.email).toContain("محاولات كثيرة");
    expect(c.notifier.of("login_code")).toHaveLength(3);
    expect(await db.select().from(loginCodes)).toHaveLength(3);
  });

  it("خمس محاولات خاطئة تحرق الرمز", async () => {
    const c = ctx();
    await auth.sendLoginCode(c, { email: "x@example.test" }, visitor());
    const code = c.notifier.of("login_code")[0]!.code;
    for (let i = 0; i < 5; i++) await auth.verifyLoginCode(c, "x@example.test", { code: "999999" }, visitor({ ip: `10.2.0.${i}` }));
    expect((await auth.verifyLoginCode(c, "x@example.test", { code }, visitor({ ip: "10.2.0.9" }))).session).toBeUndefined();
  });
});

describe("استعادة كلمة المرور", () => {
  it("الجواب واحد سواء وُجد البريد أم لا، ولا يُرسل إلا للمسجّل", async () => {
    const user = await account();
    const c = ctx();
    const known = await auth.sendResetLink(c, { email: user.email }, visitor());
    const unknown = await auth.sendResetLink(c, { email: "ghost@example.test" }, visitor());
    expect(known.redirect).toBe(unknown.redirect);
    expect(known.flash?.success).toBeTruthy();
    expect(unknown.flash?.success).toContain("إذا كان البريد");
    expect(c.notifier.of("password_reset")).toHaveLength(1);
    expect(c.notifier.of("password_reset")[0]!.resetUrl).toMatch(/^https:\/\/thebrightbath\.com\/reset-password\/[\w-]{40,}$/);
  });

  it("يغيّر كلمة المرور بالرابط الصحيح مرة واحدة ويُخرج الجلسات الأخرى", async () => {
    const user = await account();
    const c = ctx();
    const signedIn = await auth.login(c, { email: user.email, password: "password123" }, visitor());
    await auth.sendResetLink(c, { email: user.email }, visitor());
    const token = c.notifier.of("password_reset")[0]!.resetUrl.split("/").pop()!;

    expect(await auth.resetFormFor(c, token)).toEqual({ email: user.email });
    const out = await auth.applyPasswordReset(c, { token, email: user.email, password: "brand-new-pass", password_confirmation: "brand-new-pass" }, "/reset-password/" + token);
    expect(out).toMatchObject({ redirect: "/auth/access", flash: { success: expect.stringContaining("تم تغيير") } });

    expect((await auth.login(c, { email: user.email, password: "password123" }, visitor({ ip: "10.3.0.1" }))).session).toBeUndefined();
    expect((await auth.login(c, { email: user.email, password: "brand-new-pass" }, visitor({ ip: "10.3.0.2" }))).session).toBeDefined();
    expect(await db.select().from(sessions).where(eq(sessions.userId, user.id))).toHaveLength(1);
    expect(signedIn.session).toBeDefined();

    const again = await auth.applyPasswordReset(c, { token, email: user.email, password: "another-pass-1", password_confirmation: "another-pass-1" }, "/reset-password/" + token);
    expect(again.flash?.error).toContain("غير صالح");
  });

  it("رابط غير صالح أو كلمة مرور ضعيفة", async () => {
    const user = await account();
    const c = ctx();
    const form = await auth.resetFormFor(c, "nope");
    expect(form).toMatchObject({ redirect: { redirect: "/forgot-password", flash: { error: expect.stringContaining("غير صالح") } } });

    const weak = await auth.applyPasswordReset(c, { token: "t", email: user.email, password: "short", password_confirmation: "short" }, "/back");
    expect(weak.flash?.errors?.password).toContain("8");
    const mismatch = await auth.applyPasswordReset(c, { token: "t", email: user.email, password: "long-enough-1", password_confirmation: "long-enough-2" }, "/back");
    expect(mismatch.flash?.errors?.password).toBe("كلمة المرور غير متطابقة");
  });
});

describe("تسجيل الخروج", () => {
  it("يحذف الجلسة من قاعدة البيانات", async () => {
    const user = await account();
    const c = ctx();
    const { session } = await auth.login(c, { email: user.email, password: "password123" }, visitor());
    expect(await db.select().from(sessions)).toHaveLength(1);
    const out = await auth.logout(c, visitor({ sessionToken: session!.token }));
    expect(out).toEqual({ redirect: "/", endSession: true });
    expect(await db.select().from(sessions)).toHaveLength(0);
  });
});
