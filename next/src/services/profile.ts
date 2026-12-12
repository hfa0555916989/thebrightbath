import { and, eq, ne, sql } from "drizzle-orm";
import { changePassword } from "@/db/accounts";
import { users } from "@/db/schema";
import { normalizeEmail } from "@/lib/auth/login-code";
import { isStrongEnough } from "@/lib/auth/password";
import { safeOld, type Flash } from "@/views/flash";
import { nowOf, type Ctx } from "./context";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type ProfileForm = Record<string, string | undefined>;

/** ClientController::updateProfile (and the admin profile form, which has no phone). Returns the flash to show on the way back to the form. */
export async function updateClientProfile(ctx: Ctx, userId: number, form: ProfileForm, sessionToken: string): Promise<Flash> {
  const name = (form.name ?? "").trim();
  const email = normalizeEmail(form.email ?? "");
  const phone = (form.phone ?? "").trim();
  const password = form.password ?? "";
  const errors: Record<string, string> = {};

  if (!name) errors.name = "الاسم مطلوب";
  else if (name.length > 255) errors.name = "الاسم طويل جدًا";
  if (!email) errors.email = "البريد الإلكتروني مطلوب";
  else if (!EMAIL.test(email) || email.length > 255) errors.email = "صيغة البريد الإلكتروني غير صحيحة";
  if (phone.length > 20) errors.phone = "رقم الجوال طويل جدًا";
  if (password !== "") {
    if (!isStrongEnough(password)) errors.password = "كلمة المرور يجب ألا تقل عن 8 أحرف";
    else if (password !== form.password_confirmation) errors.password = "كلمة المرور غير متطابقة";
  }

  if (!errors.email) {
    const [taken] = await ctx.db.select({ id: users.id }).from(users).where(and(sql`lower(${users.email}) = ${email}`, ne(users.id, userId)));
    if (taken) errors.email = "البريد الإلكتروني مسجل مسبقاً";
  }
  if (Object.keys(errors).length) return { errors, old: safeOld({ name: form.name, email: form.email, phone: form.phone }) };

  // the admin form has no phone field: leave the stored one alone
  await ctx.db.update(users).set({ name, email, ...(form.phone !== undefined && { phone: phone || null }), updatedAt: nowOf(ctx) }).where(eq(users.id, userId));
  if (password !== "") await changePassword(ctx.db, userId, password, sessionToken, nowOf(ctx));

  return { success: "تم تحديث الملف الشخصي بنجاح" };
}
