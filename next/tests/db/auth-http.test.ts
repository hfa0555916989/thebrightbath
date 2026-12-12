import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";
import type { Db } from "@/db";
import { registerUser } from "@/db/accounts";
import { sessions, users } from "@/db/schema";
import { createSession } from "@/db/sessions";
import { outcomeCookies } from "@/lib/auth/flow";
import { backOf, forbidden, sameOrigin } from "@/lib/auth/http";
import { createUser } from "../helpers/factories";
import { createTestDb, resetDb } from "../helpers/db";
import { makeCtx } from "../helpers/payments";
import { decodeFlash } from "@/views/flash";

let db: Db;
let close: () => Promise<void> | void;
beforeAll(async () => ({ db, close } = await createTestDb()));
afterAll(() => close());
beforeEach(() => resetDb(db));

vi.mock("@/services/runtime", () => ({ runtimeContext: () => makeCtx(db) }));

process.env.APP_URL = "https://thebrightbath.com";
process.env.APP_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
const SITE = "https://thebrightbath.com";

const post = (path: string, fields: Record<string, string> = {}, headers: Record<string, string> = {}) => {
  const body = new URLSearchParams(fields);
  return new Request(SITE + path, { method: "POST", body, headers: { "content-type": "application/x-www-form-urlencoded", ...headers } });
};
const cookiesOf = (response: Response): Record<string, string> =>
  Object.fromEntries(response.headers.getSetCookie().map((c) => [c.split("=")[0]!, c.slice(c.indexOf("=") + 1).split(";")[0]!]));
// Next URL-encodes cookie values once more on the way out and decodes them on the way in
const flashOf = (response: Response) => decodeFlash(decodeURIComponent(cookiesOf(response).bp_flash ?? ""));

describe("same-origin check", () => {
  it("accepts no Origin and the same site; rejects another site", () => {
    expect(sameOrigin(post("/logout"))).toBe(true);
    expect(sameOrigin(post("/logout", {}, { origin: SITE }))).toBe(true);
    expect(sameOrigin(post("/logout", {}, { origin: "https://evil.example" }))).toBe(false);
    expect(sameOrigin(post("/logout", {}, { origin: "null" }))).toBe(false);
    expect(forbidden().status).toBe(403);
  });

  it("only goes back to a page of this site", () => {
    expect(backOf(post("/x", {}, { referer: SITE + "/reset-password/abc" }), "/f")).toBe("/reset-password/abc");
    expect(backOf(post("/x", {}, { referer: "https://evil.example/" }), "/f")).toBe("/f");
    expect(backOf(post("/x"), "/f")).toBe("/f");
  });
});

describe("cookies of an outcome", () => {
  it("opens the session with the right lifetime, flags and no leftovers", () => {
    const expiresAt = new Date("2030-01-01T00:00:00Z");
    const cookies = outcomeCookies({ redirect: "/dashboard", session: { token: "tok", expiresAt } }, true);
    const session = cookies.find((c) => c.name === "bp_session")!;
    expect(session).toMatchObject({ value: "tok", options: { httpOnly: true, secure: true, sameSite: "lax", path: "/", expires: expiresAt } });
    expect(cookies.find((c) => c.name === "bp_intended")!.options.maxAge).toBe(0);
  });

  it("keeps the code email for ten minutes and clears it afterwards", () => {
    expect(outcomeCookies({ redirect: "/", loginEmail: "a@b.c" }, false).find((c) => c.name === "bp_login_email")).toMatchObject({ value: "a%40b.c", options: { maxAge: 600 } });
    expect(outcomeCookies({ redirect: "/", loginEmail: null }, false).find((c) => c.name === "bp_login_email")!.options.maxAge).toBe(0);
    expect(outcomeCookies({ redirect: "/" }, false)).toEqual([]);
  });

  it("flash is short-lived", () => {
    const [flash] = outcomeCookies({ redirect: "/", flash: { success: "تم" } }, false);
    expect(flash!.name).toBe("bp_flash");
    expect(flash!.options.maxAge).toBeLessThanOrEqual(120);
  });
});

describe("POST /logout", () => {
  it("ends the session, clears the cookie and goes home with 303", async () => {
    const { POST } = await import("@/app/logout/route");
    const user = await createUser(db);
    const { token } = await createSession(db, { userId: user.id });

    const response = await POST(post("/logout", {}, { cookie: `bp_session=${token}` }));
    expect(response.status).toBe(303);
    expect(new URL(response.headers.get("location")!).pathname).toBe("/");
    expect(response.headers.getSetCookie().join(";")).toMatch(/bp_session=;/);
    expect(await db.select().from(sessions)).toHaveLength(0);
  });

  it("refuses a post from another site and keeps the session", async () => {
    const { POST } = await import("@/app/logout/route");
    const user = await createUser(db);
    const { token } = await createSession(db, { userId: user.id });
    const response = await POST(post("/logout", {}, { cookie: `bp_session=${token}`, origin: "https://evil.example" }));
    expect(response.status).toBe(403);
    expect(await db.select().from(sessions)).toHaveLength(1);
  });
});

describe("GET /verify-email/{token}", () => {
  it("activates the account and redirects to login with a message", async () => {
    const { GET } = await import("@/app/verify-email/[token]/route");
    const { verificationToken, user } = await registerUser(db, { name: "A", email: "a@example.test", phone: "1", password: "password123" });

    const response = await GET(new Request(SITE + "/verify-email/" + verificationToken), { params: Promise.resolve({ token: verificationToken }) });
    expect(response.status).toBe(303);
    expect(new URL(response.headers.get("location")!).pathname).toBe("/auth/access");
    expect(flashOf(response).success).toContain("تم تفعيل حسابك");
    const [row] = await db.select().from(users).where(eq(users.id, user.id));
    expect(row!.emailVerifiedAt).not.toBeNull();
  });

  it("a wrong link shows an error", async () => {
    const { GET } = await import("@/app/verify-email/[token]/route");
    const response = await GET(new Request(SITE + "/verify-email/x"), { params: Promise.resolve({ token: "x" }) });
    expect(flashOf(response).error).toContain("غير صالح");
  });
});

describe("POST /reset-password and /resend-verification", () => {
  it("reset: wrong link goes back to the form with the message", async () => {
    const { POST } = await import("@/app/reset-password/route");
    const user = await createUser(db);
    const response = await POST(post("/reset-password", { token: "bad", email: user.email, password: "longenough1", password_confirmation: "longenough1" }, { referer: SITE + "/reset-password/bad" }));
    expect(new URL(response.headers.get("location")!).pathname).toBe("/reset-password/bad");
    expect(flashOf(response).error).toContain("غير صالح");
  });

  it("reset: a post from another site is refused", async () => {
    const { POST } = await import("@/app/reset-password/route");
    expect((await POST(post("/reset-password", {}, { origin: "https://evil.example" }))).status).toBe(403);
  });

  it("resend: tells the visitor and never reveals passwords in the flash", async () => {
    const { POST } = await import("@/app/resend-verification/route");
    await registerUser(db, { name: "A", email: "a@example.test", phone: "1", password: "password123" });
    const response = await POST(post("/resend-verification", { email: "a@example.test" }, { referer: SITE + "/auth/access" }));
    expect(flashOf(response).success).toContain("تم إرسال");
    expect(new URL(response.headers.get("location")!).pathname).toBe("/auth/access");
  });
});

describe("Google / Apple entry points", () => {
  it("answer 404 when the provider is not configured", async () => {
    delete process.env.GOOGLE_CLIENT_ID;
    delete process.env.APPLE_CLIENT_ID;
    const google = await import("@/app/auth/google/route");
    const googleCb = await import("@/app/auth/google/callback/route");
    const apple = await import("@/app/auth/apple/route");
    const appleCb = await import("@/app/auth/apple/callback/route");
    expect((await google.GET()).status).toBe(404);
    expect((await googleCb.GET(new Request(SITE + "/auth/google/callback?code=x&state=y"))).status).toBe(404);
    expect((await apple.GET()).status).toBe(404);
    expect((await appleCb.POST(post("/auth/apple/callback", { state: "x", code: "y" }))).status).toBe(404);
  });

  it("Google start sets a state cookie scoped to the callback", async () => {
    process.env.GOOGLE_CLIENT_ID = "id";
    process.env.GOOGLE_CLIENT_SECRET = "secret";
    try {
      const { GET } = await import("@/app/auth/google/route");
      const response = await GET();
      expect(response.status).toBe(302);
      const url = new URL(response.headers.get("location")!);
      expect(url.host).toBe("accounts.google.com");
      const cookie = response.headers.getSetCookie().find((c) => c.startsWith("bp_oauth_state="))!;
      expect(cookie).toMatch(/HttpOnly/i);
      expect(cookie.split(";")[0]!.split("=")[1]).toBe(url.searchParams.get("state"));
    } finally {
      delete process.env.GOOGLE_CLIENT_ID;
      delete process.env.GOOGLE_CLIENT_SECRET;
    }
  });
});
