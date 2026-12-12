import { authenticate, claimFirstAdmin, EmailTakenError, findOrCreateAccount, findUserByResetToken, registerUser, requestPasswordReset, resendVerification, resetPassword, verifyEmail } from "@/db/accounts";
import { consumeLoginCode, issueLoginCode } from "@/db/loginCodes";
import { hit } from "@/db/rateLimit";
import { createSession, destroySession, type UserRow } from "@/db/sessions";
import { limiters } from "@/lib/auth/rate-limit";
import { homeFor, safeRedirect, type Role } from "@/lib/auth/access";
import { CODE_TTL_MINUTES, normalizeEmail } from "@/lib/auth/login-code";
import { isStrongEnough } from "@/lib/auth/password";
import { turnstileFromEnv, verifyTurnstile, type TurnstileConfig } from "@/lib/auth/turnstile";
import { notifySafely } from "@/lib/notify";
import { route, routePath } from "@/lib/routes";
import { safeOld, type Flash } from "@/views/flash";
import { nowOf, type Ctx } from "./context";

/**
 * The account flows behind the login/registration pages. Each returns an outcome (where to
 * go, what to flash, which session to open) and the HTTP layer applies it, so the rules
 * live here and are tested without a browser.
 */
export interface AuthOutcome {
  redirect: string;
  flash?: Flash;
  /** Open this session (set the cookie). */
  session?: { token: string; expiresAt: Date };
  /** Close the current session (clear the cookie). */
  endSession?: boolean;
  /** The address a login code was sent to: string = remember it, null = forget it, undefined = leave as is. */
  loginEmail?: string | null;
}

export interface Visitor {
  ip: string;
  userAgent?: string | null;
  /** The page the visitor was trying to reach before being asked to sign in */
  intended?: string | null;
  /** The session cookie of this visitor, if any */
  sessionToken?: string;
  turnstile?: TurnstileConfig;
}

export type Form = Record<string, string | undefined>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (form: Form, key: string): string => (form[key] ?? "").trim();
const accepted = (value: string | undefined): boolean => ["on", "1", "true", "yes"].includes((value ?? "").toLowerCase());

const failure = (back: string, form: Form, errors: Record<string, string>, extra: Flash = {}): AuthOutcome => ({
  redirect: back,
  flash: { errors, old: safeOld(form), ...extra },
});

const throttled = (back: string, form: Form, seconds: number): AuthOutcome =>
  failure(back, form, { email: `محاولات كثيرة. حاول مرة أخرى بعد ${seconds} ثانية.` });

async function robotCheck(form: Form, visitor: Visitor, ctx: Ctx): Promise<string | null> {
  const result = await verifyTurnstile(form["cf-turnstile-response"], visitor.ip, visitor.turnstile ?? turnstileFromEnv(), ctx.fetch);
  return result.ok ? null : result.message;
}

async function openSession(ctx: Ctx, user: UserRow, visitor: Visitor, remember: boolean): Promise<AuthOutcome["session"]> {
  return createSession(ctx.db, { userId: user.id, ip: visitor.ip, userAgent: visitor.userAgent, remember }, nowOf(ctx));
}

const landing = (user: UserRow, visitor: Visitor): string => safeRedirect(visitor.intended, homeFor(user.role as Role));

/** POST /auth/access */
export async function login(ctx: Ctx, form: Form, visitor: Visitor): Promise<AuthOutcome> {
  const back = routePath("login");
  const rate = await hit(ctx.db, limiters.login(visitor.ip), nowOf(ctx));
  if (!rate.allowed) return throttled(back, form, rate.retryAfterSeconds);

  const errors: Record<string, string> = {};
  const email = normalizeEmail(text(form, "email"));
  if (!email) errors.email = "البريد الإلكتروني مطلوب";
  else if (!EMAIL.test(email)) errors.email = "صيغة البريد الإلكتروني غير صحيحة";
  if (!form.password) errors.password = "كلمة المرور مطلوبة";
  const robot = await robotCheck(form, visitor, ctx);
  if (robot) errors["cf-turnstile-response"] = robot;
  if (Object.keys(errors).length) return failure(back, form, errors);

  const result = await authenticate(ctx.db, email, form.password!);
  if (!result.ok && result.reason === "unverified") {
    return failure(back, form, { email: "يرجى تفعيل حسابك أولاً. تحقق من بريدك الإلكتروني." }, { show_resend: true, unverified_email: result.email });
  }
  if (!result.ok) return { redirect: back, flash: { errors: { email: "البيانات المدخلة غير صحيحة." }, old: { email } } };

  return {
    redirect: landing(result.user, visitor),
    session: await openSession(ctx, result.user, visitor, accepted(form.remember)),
  };
}

/** POST /register */
export async function register(ctx: Ctx, form: Form, visitor: Visitor): Promise<AuthOutcome> {
  const back = routePath("register");
  const errors: Record<string, string> = {};
  const name = text(form, "name");
  const email = normalizeEmail(text(form, "email"));
  const phone = text(form, "phone");

  if (!name) errors.name = "الاسم مطلوب";
  else if (name.length > 255) errors.name = "الاسم طويل جدًا";
  if (!email) errors.email = "البريد الإلكتروني مطلوب";
  else if (!EMAIL.test(email) || email.length > 255) errors.email = "صيغة البريد الإلكتروني غير صحيحة";
  if (!phone) errors.phone = "رقم الجوال مطلوب";
  else if (phone.length > 20) errors.phone = "رقم الجوال طويل جدًا";
  if (!form.password) errors.password = "كلمة المرور مطلوبة";
  else if (!isStrongEnough(form.password)) errors.password = "كلمة المرور يجب ألا تقل عن 8 أحرف";
  else if (form.password !== form.password_confirmation) errors.password = "كلمة المرور غير متطابقة";
  if (!accepted(form.terms)) errors.terms = "يجب الموافقة على الشروط والأحكام";
  const robot = await robotCheck(form, visitor, ctx);
  if (robot) errors["cf-turnstile-response"] = robot;
  if (Object.keys(errors).length) return failure(back, form, errors);

  try {
    const { user, verificationToken } = await registerUser(ctx.db, { name, email, phone, password: form.password! }, nowOf(ctx));
    await notifySafely(ctx.notifier, {
      type: "welcome",
      to: user.email,
      name: user.name,
      email: user.email,
      verificationUrl: route("verification.verify", { token: verificationToken }),
    });
  } catch (error) {
    if (error instanceof EmailTakenError) return failure(back, form, { email: "البريد الإلكتروني مسجل مسبقاً" });
    throw error;
  }

  return { redirect: routePath("login"), flash: { success: "تم إنشاء حسابك بنجاح! يرجى التحقق من بريدك الإلكتروني لتفعيل الحساب." } };
}

/** GET /verify-email/{token} */
export async function confirmEmail(ctx: Ctx, token: string): Promise<AuthOutcome> {
  const ok = await verifyEmail(ctx.db, token, nowOf(ctx));
  return {
    redirect: routePath("login"),
    flash: ok ? { success: "تم تفعيل حسابك بنجاح! يمكنك الآن تسجيل الدخول." } : { error: "رابط التفعيل غير صالح أو منتهي الصلاحية." },
  };
}

/** POST /resend-verification */
export async function resendActivation(ctx: Ctx, form: Form, back: string): Promise<AuthOutcome> {
  const email = normalizeEmail(text(form, "email"));
  if (!EMAIL.test(email)) return { redirect: back, flash: { errors: { email: "صيغة البريد الإلكتروني غير صحيحة" } } };

  const fresh = await resendVerification(ctx.db, email, nowOf(ctx));
  if (!fresh) return { redirect: back, flash: { error: "هذا البريد الإلكتروني مُفعّل مسبقاً." } };

  try {
    await ctx.notifier.send({
      type: "welcome",
      to: fresh.user.email,
      name: fresh.user.name,
      email: fresh.user.email,
      verificationUrl: route("verification.verify", { token: fresh.verificationToken }),
    });
  } catch {
    return { redirect: back, flash: { error: "حدث خطأ في إرسال البريد. يرجى المحاولة لاحقاً." } };
  }
  return { redirect: back, flash: { success: "تم إرسال رابط التفعيل إلى بريدك الإلكتروني." } };
}

/** POST /auth/code — email a one-time sign-in code. */
export async function sendLoginCode(ctx: Ctx, form: Form, visitor: Visitor): Promise<AuthOutcome> {
  const back = routePath("login.code");
  const email = normalizeEmail(text(form, "email"));
  const rate = await hit(ctx.db, limiters.loginCode(email || "-", visitor.ip), nowOf(ctx));
  if (!rate.allowed) return throttled(back, form, rate.retryAfterSeconds);

  const errors: Record<string, string> = {};
  if (!email) errors.email = "البريد الإلكتروني مطلوب";
  else if (!EMAIL.test(email) || email.length > 255) errors.email = "صيغة البريد الإلكتروني غير صحيحة";
  const robot = await robotCheck(form, visitor, ctx);
  if (robot) errors["cf-turnstile-response"] = robot;
  if (Object.keys(errors).length) return failure(back, form, errors);

  try {
    const code = await issueLoginCode(ctx.db, email, visitor.ip, ctx.key, nowOf(ctx));
    await ctx.notifier.send({ type: "login_code", to: email, code, minutes: CODE_TTL_MINUTES });
  } catch (error) {
    ctx.log?.error("Failed to send login code", error);
    return failure(back, form, { email: "تعذر إرسال الرمز الآن. حاول مرة أخرى بعد قليل." });
  }

  return {
    redirect: routePath("login.code.verify"),
    loginEmail: email,
    flash: { success: `أرسلنا رمز الدخول إلى بريدك. صلاحيته ${CODE_TTL_MINUTES} دقائق.` },
  };
}

/** POST /auth/code/verify — `email` is the address remembered when the code was sent. */
export async function verifyLoginCode(ctx: Ctx, email: string | undefined, form: Form, visitor: Visitor): Promise<AuthOutcome> {
  if (!email) return { redirect: routePath("login.code"), flash: { error: "انتهت الجلسة. أدخل بريدك واطلب رمزًا جديدًا." } };

  const back = routePath("login.code.verify");
  const rate = await hit(ctx.db, limiters.login(visitor.ip), nowOf(ctx));
  if (!rate.allowed) return failure(back, form, { code: `محاولات كثيرة. حاول مرة أخرى بعد ${rate.retryAfterSeconds} ثانية.` });

  const code = text(form, "code");
  if (!code) return failure(back, form, { code: "أدخل الرمز الذي وصلك على البريد" });
  if (code.length > 20) return failure(back, form, { code: "الرمز غير صحيح أو انتهت صلاحيته. يمكنك طلب رمز جديد." });

  if (!(await consumeLoginCode(ctx.db, email, code, ctx.key, nowOf(ctx)))) {
    return failure(back, form, { code: "الرمز غير صحيح أو انتهت صلاحيته. يمكنك طلب رمز جديد." });
  }

  const user = await claimFirstAdmin(ctx.db, await findOrCreateAccount(ctx.db, email, null, nowOf(ctx)), process.env.ADMIN_EMAIL);
  return { redirect: landing(user, visitor), loginEmail: null, session: await openSession(ctx, user, visitor, true) };
}

/** POST /forgot-password */
export async function sendResetLink(ctx: Ctx, form: Form, visitor: Visitor): Promise<AuthOutcome> {
  const back = routePath("password.forgot");
  const errors: Record<string, string> = {};
  const email = normalizeEmail(text(form, "email"));
  if (!email) errors.email = "البريد الإلكتروني مطلوب";
  else if (!EMAIL.test(email)) errors.email = "يرجى إدخال بريد إلكتروني صحيح";
  const robot = await robotCheck(form, visitor, ctx);
  if (robot) errors["cf-turnstile-response"] = robot;
  if (Object.keys(errors).length) return failure(back, form, errors);

  // Same answer whether or not the address exists, so the form can't be used to find accounts.
  const reset = await requestPasswordReset(ctx.db, email, nowOf(ctx));
  if (!reset) return { redirect: back, flash: { success: "إذا كان البريد الإلكتروني مسجلاً لدينا، سيتم إرسال رابط استعادة كلمة المرور." } };

  try {
    await ctx.notifier.send({
      type: "password_reset",
      to: reset.user.email,
      name: reset.user.name,
      email: reset.user.email,
      resetUrl: route("password.reset", { token: reset.token }),
    });
  } catch {
    return { redirect: back, flash: { error: "حدث خطأ في إرسال البريد. يرجى المحاولة لاحقاً." } };
  }
  return { redirect: back, flash: { success: "تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني." } };
}

/** GET /reset-password/{token}: the address the link belongs to, or the redirect when it is not valid. */
export async function resetFormFor(ctx: Ctx, token: string): Promise<{ email: string } | { redirect: AuthOutcome }> {
  const user = await findUserByResetToken(ctx.db, token, nowOf(ctx));
  if (user) return { email: user.email };
  return { redirect: { redirect: routePath("password.forgot"), flash: { error: "رابط استعادة كلمة المرور غير صالح أو منتهي الصلاحية." } } };
}

/** POST /reset-password */
export async function applyPasswordReset(ctx: Ctx, form: Form, back: string): Promise<AuthOutcome> {
  const errors: Record<string, string> = {};
  const email = normalizeEmail(text(form, "email"));
  if (!form.token) errors.token = "رابط الاستعادة غير صالح";
  if (!EMAIL.test(email)) errors.email = "يرجى إدخال بريد إلكتروني صحيح";
  if (!form.password) errors.password = "كلمة المرور مطلوبة";
  else if (!isStrongEnough(form.password)) errors.password = "كلمة المرور يجب ألا تقل عن 8 أحرف";
  else if (form.password !== form.password_confirmation) errors.password = "كلمة المرور غير متطابقة";
  if (Object.keys(errors).length) return failure(back, form, errors);

  const ok = await resetPassword(ctx.db, email, form.token!, form.password!, nowOf(ctx));
  if (!ok) return { redirect: back, flash: { error: "رابط استعادة كلمة المرور غير صالح أو منتهي الصلاحية." } };

  return { redirect: routePath("login"), flash: { success: "تم تغيير كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول." } };
}

/** POST /logout */
export async function logout(ctx: Ctx, visitor: Visitor): Promise<AuthOutcome> {
  await destroySession(ctx.db, visitor.sessionToken);
  return { redirect: "/", endSession: true };
}
