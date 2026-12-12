import { randomBytes, verify } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { canAccessAdmin, canAccessConsultantArea, homeFor, safeRedirect } from "@/lib/auth/access";
import {
  appleAuthorizeUrl,
  appleClaims,
  appleEmailVerified,
  appleEnabled,
  clientSecret,
  nonceFromState,
  normalizePrivateKey,
  verifyAppleIdToken,
} from "@/lib/auth/apple";
import { fetchGoogleProfile, googleAuthorizeUrl, googleEnabled, stateMatches } from "@/lib/auth/google";
import { decodeJwt, verifyRS256 } from "@/lib/auth/jwt";
import { CODE_LENGTH, codeMatches, generateCode, hashCode, normalizeCode } from "@/lib/auth/login-code";
import { DUMMY_HASH, hashPassword, isStrongEnough, verifyPassword } from "@/lib/auth/password";
import { limiters } from "@/lib/auth/rate-limit";
import { TURNSTILE_MESSAGES, turnstileEnabled, verifyTurnstile } from "@/lib/auth/turnstile";
import { fakeApple, hashNonce, newP8 } from "./helpers/apple";

const SECRET = randomBytes(32);
const NOW = 1_800_000_000;

describe("كلمات المرور", () => {
  it("تجزئة وتحقق، وكل تجزئة مختلفة", async () => {
    const hash = await hashPassword("كلمة-سر-قوية");
    expect(hash).toMatch(/^scrypt\$/);
    expect(await verifyPassword("كلمة-سر-قوية", hash)).toBe(true);
    expect(await verifyPassword("خاطئة", hash)).toBe(false);
    expect(await hashPassword("كلمة-سر-قوية")).not.toBe(hash);
  });

  it("صيغة مخزنة غريبة ترفض بدل أن تنهار", async () => {
    expect(await verifyPassword("x", "plain")).toBe(false);
    expect(await verifyPassword("x", "bcrypt$1$2$3$4$5")).toBe(false);
    expect(await verifyPassword("x", DUMMY_HASH)).toBe(false);
  });

  it("8 أحرف على الأقل", () => {
    expect(isStrongEnough("1234567")).toBe(false);
    expect(isStrongEnough("12345678")).toBe(true);
  });
});

describe("رمز الدخول بالبريد", () => {
  it("6 أرقام دائمًا بما فيها الأصفار البادئة", () => {
    for (let i = 0; i < 200; i++) expect(generateCode()).toMatch(new RegExp(`^\\d{${CODE_LENGTH}}$`));
  });

  it("يُنظَّف من المسافات والرموز", () => {
    expect(normalizeCode(" 123-456 ")).toBe("123456");
  });

  it("التجزئة مفتاحية: مفتاح آخر أو بريد آخر لا يطابق", () => {
    const hash = hashCode("a@x.com", "123456", SECRET);
    expect(codeMatches("A@x.com ", "123 456", hash, SECRET)).toBe(true);
    expect(codeMatches("a@x.com", "123456", hash, randomBytes(32))).toBe(false);
    expect(codeMatches("b@x.com", "123456", hash, SECRET)).toBe(false);
    expect(codeMatches("a@x.com", "654321", hash, SECRET)).toBe(false);
  });
});

describe("Turnstile", () => {
  const config = { siteKey: "site", secretKey: "secret" };
  const reply = (success: boolean) => vi.fn().mockResolvedValue(new Response(JSON.stringify({ success })));

  it("معطل بلا مفاتيح: يمر بدون فحص", async () => {
    const fetchFn = vi.fn();
    expect(turnstileEnabled({})).toBe(false);
    expect(await verifyTurnstile(undefined, null, {}, fetchFn)).toEqual({ ok: true });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("يتطلب رمزًا عند التفعيل", async () => {
    expect(await verifyTurnstile("", null, config, reply(true))).toEqual({ ok: false, message: TURNSTILE_MESSAGES.missing });
    expect(await verifyTurnstile(undefined, null, config, reply(true))).toEqual({ ok: false, message: TURNSTILE_MESSAGES.missing });
  });

  it("رمز صالح يمر ويُرسل السر وعنوان IP", async () => {
    const fetchFn = reply(true);
    expect(await verifyTurnstile("tok", "203.0.113.5", config, fetchFn)).toEqual({ ok: true });

    const body = (fetchFn.mock.calls[0]![1] as RequestInit).body as URLSearchParams;
    expect(Object.fromEntries(body)).toEqual({ secret: "secret", response: "tok", remoteip: "203.0.113.5" });
  });

  it("رمز مرفوض يفشل", async () => {
    expect(await verifyTurnstile("tok", null, config, reply(false))).toEqual({ ok: false, message: TURNSTILE_MESSAGES.failed });
  });

  it("انقطاع Cloudflare يرفض (fail closed)", async () => {
    const down = vi.fn().mockRejectedValue(new Error("network"));
    expect(await verifyTurnstile("tok", null, config, down)).toEqual({ ok: false, message: TURNSTILE_MESSAGES.failed });
  });
});

describe("الأدوار والتحويل", () => {
  it("كل دور له صفحته", () => {
    expect(homeFor("client")).toBe("/dashboard");
    expect(homeFor("counselor")).toBe("/consultant/dashboard");
    expect(homeFor("admin")).toBe(`/${process.env.ADMIN_PATH ?? "control-panel"}`);
  });

  it("لوحة الإدارة للأدمن فقط، والمستشار له منطقته", () => {
    expect(canAccessAdmin({ role: "admin" })).toBe(true);
    expect(canAccessAdmin({ role: "counselor" })).toBe(false);
    expect(canAccessAdmin({ role: "client" })).toBe(false);
    expect(canAccessAdmin(null)).toBe(false);
    expect(canAccessConsultantArea({ role: "counselor" })).toBe(true);
    expect(canAccessConsultantArea({ role: "client" })).toBe(false);
  });

  it.each(["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "dashboard", "", null, undefined, "/a\nb"])(
    "تحويل غير آمن مرفوض: %j",
    (target) => expect(safeRedirect(target as string, "/dashboard")).toBe("/dashboard"),
  );

  it("مسار نسبي من نفس الموقع مقبول", () => {
    expect(safeRedirect("/my-bookings?x=1", "/dashboard")).toBe("/my-bookings?x=1");
  });
});

describe("حدود المعدل", () => {
  it("إرسال الرمز: 3 في الدقيقة لكل بريد و20 في الساعة لكل IP", () => {
    expect(limiters.loginCode(" A@x.com", "1.2.3.4")).toEqual([
      { key: "login-code:email:a@x.com", max: 3, windowSeconds: 60 },
      { key: "login-code:ip:1.2.3.4", max: 20, windowSeconds: 3600 },
    ]);
    expect(limiters.login("1.2.3.4")[0]).toMatchObject({ max: 5, windowSeconds: 60 });
  });
});

describe("Google", () => {
  const config = { clientId: "cid", clientSecret: "csecret" };

  it("يتفعل بالمفتاحين معًا فقط", () => {
    expect(googleEnabled({})).toBe(false);
    expect(googleEnabled({ clientId: "x" })).toBe(false);
    expect(googleEnabled(config)).toBe(true);
  });

  it("رابط التفويض يحمل عميلنا وعنوان العودة والحالة", () => {
    const url = new URL(googleAuthorizeUrl(config, "https://site.test/auth/google/callback", "st"));
    expect(url.origin + url.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      client_id: "cid",
      redirect_uri: "https://site.test/auth/google/callback",
      response_type: "code",
      state: "st",
    });
  });

  it("الحالة تُقارن بأمان", () => {
    expect(stateMatches("abc", "abc")).toBe(true);
    expect(stateMatches("abc", "abd")).toBe(false);
    expect(stateMatches("abc", "abcd")).toBe(false);
    expect(stateMatches(undefined, "abc")).toBe(false);
    expect(stateMatches("abc", null)).toBe(false);
  });

  const fetchSequence = (token: Response, info?: Response) =>
    vi.fn().mockResolvedValueOnce(token).mockResolvedValueOnce(info ?? new Response("{}", { status: 500 }));
  const json = (body: object, status = 200) => new Response(JSON.stringify(body), { status });

  it("الملف الشخصي بعد تبادل الرمز", async () => {
    const fetchFn = fetchSequence(json({ access_token: "at" }), json({ sub: "123", email: "s@x.com", email_verified: true, name: "سارة" }));
    expect(await fetchGoogleProfile(config, "code", "https://site.test/cb", fetchFn)).toEqual({
      id: "123",
      email: "s@x.com",
      name: "سارة",
      emailVerified: true,
    });
  });

  it("بريد غير موثّق أو بدون @ لا يُعدّ موثّقًا", async () => {
    for (const info of [{ sub: "1", email: "s@x.com", email_verified: false }, { sub: "1", email: "nope", email_verified: true }, { sub: "1" }]) {
      const profile = await fetchGoogleProfile(config, "c", "r", fetchSequence(json({ access_token: "at" }), json(info)));
      expect(profile?.emailVerified).toBe(false);
    }
  });

  it("فشل التبادل أو الشبكة يرجع null", async () => {
    expect(await fetchGoogleProfile(config, "c", "r", fetchSequence(json({ error: "invalid_grant" }, 400)))).toBeNull();
    expect(await fetchGoogleProfile(config, "c", "r", vi.fn().mockRejectedValue(new Error("down")))).toBeNull();
  });
});

describe("Apple", () => {
  const { pem, publicKey } = newP8();
  const config = { clientId: "com.example.web", teamId: "TEAM123", keyId: "KEY123", privateKey: pem };
  const apple = fakeApple();
  const token = (over: Record<string, unknown> = {}, nonce = "raw-nonce") =>
    apple.idToken({
      iss: "https://appleid.apple.com",
      aud: config.clientId,
      sub: "apple-user-1",
      nonce: hashNonce(nonce),
      email: "s@x.com",
      email_verified: "true",
      exp: NOW + 600,
      ...over,
    });
  const log = () => ({ warn: vi.fn() });

  it("يتفعل بالحقول الأربعة، ويقبل المفتاح في سطر واحد بـ \\n", () => {
    expect(appleEnabled({})).toBe(false);
    expect(appleEnabled({ ...config, keyId: undefined })).toBe(false);
    expect(appleEnabled(config)).toBe(true);
    expect(normalizePrivateKey("a\\nb\\nc")).toBe("a\nb\nc");
    expect(appleEnabled({ ...config, privateKey: pem.replaceAll("\n", "\\n") })).toBe(true);
  });

  it("رابط التفويض: form_post وclient_id وحالة مشفرة ونونس مجزأ", () => {
    const url = new URL(appleAuthorizeUrl(config, "https://site.test/auth/apple/callback", SECRET, NOW));
    const q = Object.fromEntries(url.searchParams);

    expect(url.origin + url.pathname).toBe("https://appleid.apple.com/auth/authorize");
    expect(q).toMatchObject({ response_mode: "form_post", client_id: config.clientId, scope: "name email", redirect_uri: "https://site.test/auth/apple/callback" });

    const nonce = nonceFromState(q.state!, SECRET, NOW)!;
    expect(nonce).toHaveLength(40);
    expect(q.nonce).toBe(hashNonce(nonce)); // Apple لا يرى النونس الخام
  });

  it("الحالة القديمة أو المزوّرة أو بمفتاح آخر ترفض", () => {
    const state = new URL(appleAuthorizeUrl(config, "r", SECRET, NOW)).searchParams.get("state")!;

    expect(nonceFromState(state, SECRET, NOW + 600)).not.toBeNull();
    expect(nonceFromState(state, SECRET, NOW + 601)).toBeNull();
    expect(nonceFromState(state, randomBytes(32), NOW)).toBeNull();
    expect(nonceFromState("forged", SECRET, NOW)).toBeNull();
    expect(nonceFromState("", SECRET, NOW)).toBeNull();
  });

  it("السر السري هو JWT بـ ES256 موقّع بمفتاح الـ p8", () => {
    const jwt = clientSecret(config, NOW);
    const [h, p, s] = jwt.split(".");
    const decoded = decodeJwt(jwt)!;

    expect(decoded.header).toMatchObject({ alg: "ES256", kid: "KEY123" });
    expect(decoded.claims).toEqual({ iss: "TEAM123", iat: NOW, exp: NOW + 300, aud: "https://appleid.apple.com", sub: config.clientId });
    expect(verify("sha256", Buffer.from(`${h}.${p}`), { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(s!, "base64url"))).toBe(true);
  });

  it("رمز صحيح يُقبل", () => {
    expect(verifyAppleIdToken(token(), config.clientId, "raw-nonce", apple.jwks, NOW)).toMatchObject({ sub: "apple-user-1" });
  });

  it.each([
    ["nonce مختلف", () => token({}, "other"), "nonce"],
    ["تطبيق آخر (audience)", () => token({ aud: "com.other.app" }), "audience"],
    ["مُصدر مزوّر", () => token({ iss: "https://evil.example" }), "issuer"],
    ["بدون sub", () => token({ sub: "" }), "subject"],
    ["منتهي", () => token({ exp: NOW - 120 }), "expired"],
  ])("%s يُرفض ويسجَّل سببه", (_name, make, reason) => {
    const logger = log();
    expect(verifyAppleIdToken(make(), config.clientId, "raw-nonce", apple.jwks, NOW, logger)).toBeNull();
    expect(logger.warn).toHaveBeenCalledWith("Apple sign-in: ID token rejected", { reason });
  });

  it("توقيع من مفتاح آخر أو خوارزمية مختلفة يُرفض", () => {
    const other = fakeApple("apple-key-1"); // نفس الـ kid، مفتاح مختلف
    expect(verifyRS256(other.idToken({ exp: NOW + 600 }), apple.jwks, NOW)).toEqual({ ok: false, reason: "signature" });
    expect(verifyRS256(apple.idToken({}, { alg: "HS256" }), apple.jwks, NOW)).toEqual({ ok: false, reason: "algorithm" });
    expect(verifyRS256(apple.idToken({}, { kid: "unknown" }), apple.jwks, NOW)).toEqual({ ok: false, reason: "key" });
    expect(verifyRS256("a.b", apple.jwks, NOW)).toEqual({ ok: false, reason: "malformed" });
  });

  it("البريد موثّق إذا كان email_verified صحيحًا أو 'true' فقط", () => {
    expect(appleEmailVerified({ email: "a@b.c", email_verified: "true" })).toBe(true);
    expect(appleEmailVerified({ email: "a@b.c", email_verified: true })).toBe(true);
    expect(appleEmailVerified({ email: "a@b.c", email_verified: "false" })).toBe(false);
    expect(appleEmailVerified({ email_verified: true })).toBe(false);
  });

  it("تبادل الرمز الناجح يعيد المطالبات", async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id_token: token() })));
    const claims = await appleClaims(config, "code", "raw-nonce", "https://site.test/cb", NOW, { fetch: fetchFn, keys: async () => apple.jwks });

    expect(claims).toMatchObject({ sub: "apple-user-1" });
    const body = Object.fromEntries((fetchFn.mock.calls[0]![1] as RequestInit).body as URLSearchParams);
    expect(body).toMatchObject({ grant_type: "authorization_code", code: "code", client_id: config.clientId });
  });

  it("رفض أبل لتبادل الرمز يُسجَّل بسببه وبصمة المفتاح", async () => {
    const logger = log();
    const fetchFn = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "invalid_client" }), { status: 400 }));

    expect(await appleClaims(config, "code", "n", "r", NOW, { fetch: fetchFn, log: logger })).toBeNull();
    expect(logger.warn).toHaveBeenCalledWith(
      "Apple sign-in: token exchange refused",
      expect.objectContaining({ status: 400, error: "invalid_client", team_id: "TEAM123", key_id: "KEY123", key_fingerprint: expect.stringMatching(/^[0-9a-f]{12}$/) }),
    );
  });

  it("مفتاح p8 تالف يُسجَّل ولا ينهار", async () => {
    const logger = log();
    const fetchFn = vi.fn();

    expect(await appleClaims({ ...config, privateKey: "not a key" }, "c", "n", "r", NOW, { fetch: fetchFn, log: logger })).toBeNull();
    expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining("client secret"), expect.any(Object));
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("فشل الشبكة يُسجَّل ويرجع null", async () => {
    const logger = log();
    expect(await appleClaims(config, "c", "n", "r", NOW, { fetch: vi.fn().mockRejectedValue(new Error("down")), log: logger })).toBeNull();
    expect(logger.warn).toHaveBeenCalledWith("Apple sign-in: token request failed", { error: "down" });
  });
});
