import { and, eq, ne, sql } from "drizzle-orm";
import { adminConsultantOf } from "@/db/adminConsultants";
import { consultants, consultantSchedules, users } from "@/db/schema";
import { normalizeEmail } from "@/lib/auth/login-code";
import { hashPassword, isStrongEnough } from "@/lib/auth/password";
import { safeOld, type Flash } from "@/views/flash";
import { nowOf, UserFacingError, type Ctx } from "./context";
import { deleteUpload, imageError, storeUpload, type UploadedFile } from "./uploads";

export type Form = Record<string, string | undefined>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

/** What the create/edit forms send back when validation fails (never the passwords). */
const OLD_FIELDS = ["name", "email", "phone", "specialization", "specialization_ar", "bio", "bio_ar", "price_per_30_min", "price_per_60_min", "experience_years", "is_active", "is_featured", "commission_rate"];

const checked = (value: string | undefined): boolean => value === "1" || value === "true" || value === "on";
const isNumber = (v: string): boolean => v.trim() !== "" && Number.isFinite(Number(v));

interface Parsed {
  values: { name: string; email: string; phone: string; specialization: string; specializationAr: string; bio: string | null; bioAr: string | null; pricePer30Min: string; pricePer60Min: string; experienceYears: number; isActive: boolean; isFeatured: boolean; commissionRate: string | null };
  password: string;
  errors: Record<string, string>;
}

/** The `store` / `update` validation rules of Admin\ConsultantController, with Arabic messages. */
function parse(form: Form, passwordRequired: boolean): Parsed {
  const errors: Record<string, string> = {};
  const text = (key: string) => (form[key] ?? "").trim();
  const required = (key: string, message: string, max = 255) => {
    const v = text(key);
    if (!v) errors[key] = message;
    else if ([...v].length > max) errors[key] = "النص طويل جدًا";
    return v;
  };

  const name = required("name", "الاسم مطلوب");
  const email = normalizeEmail(form.email ?? "");
  if (!email) errors.email = "البريد الإلكتروني مطلوب";
  else if (!EMAIL.test(email) || email.length > 255) errors.email = "صيغة البريد الإلكتروني غير صحيحة";
  const phone = required("phone", "رقم الجوال مطلوب", 20);
  const specialization = required("specialization", "التخصص (إنجليزي) مطلوب");
  const specializationAr = required("specialization_ar", "التخصص (عربي) مطلوب");

  const password = form.password ?? "";
  if (password === "" ? passwordRequired : false) errors.password = "كلمة المرور مطلوبة";
  else if (password !== "" && !isStrongEnough(password)) errors.password = "كلمة المرور يجب ألا تقل عن 8 أحرف";
  else if (password !== "" && password !== form.password_confirmation) errors.password = "كلمة المرور غير متطابقة";

  const price = (key: "price_per_30_min" | "price_per_60_min") => {
    const v = text(key);
    if (!v) errors[key] = "السعر مطلوب";
    else if (!isNumber(v) || Number(v) < 0) errors[key] = "السعر يجب أن يكون رقمًا لا يقل عن 0";
    return v;
  };
  const price30 = price("price_per_30_min");
  const price60 = price("price_per_60_min");

  const years = text("experience_years");
  if (!years) errors.experience_years = "سنوات الخبرة مطلوبة";
  else if (!/^\d+$/.test(years)) errors.experience_years = "سنوات الخبرة يجب أن تكون رقمًا صحيحًا لا يقل عن 0";

  // the commission is only on the edit form; blank = the platform default
  const commission = text("commission_rate");
  if (commission && (!isNumber(commission) || Number(commission) < 0 || Number(commission) > 100)) errors.commission_rate = "نسبة العمولة يجب أن تكون بين 0 و100";

  return {
    values: {
      name,
      email,
      phone,
      specialization,
      specializationAr,
      bio: text("bio") || null,
      bioAr: text("bio_ar") || null,
      pricePer30Min: price30,
      pricePer60Min: price60,
      experienceYears: Number(years) || 0,
      // an unchecked box sends nothing: it means "off" (the old site read it as "on" and could not deactivate)
      isActive: checked(form.is_active),
      isFeatured: checked(form.is_featured),
      commissionRate: commission && !errors.commission_rate ? String(Number(commission)) : null,
    },
    password,
    errors,
  };
}

const failure = (form: Form, errors: Record<string, string>): Flash => ({ errors, old: safeOld(Object.fromEntries(OLD_FIELDS.map((k) => [k, form[k]]))) });

async function emailTaken(ctx: Ctx, email: string, exceptUserId?: number): Promise<boolean> {
  const [row] = await ctx.db
    .select({ id: users.id })
    .from(users)
    .where(and(sql`lower(${users.email}) = ${email}`, exceptUserId ? ne(users.id, exceptUserId) : undefined));
  return Boolean(row);
}

/** Store (`ok`) or the flash to send back to the form. */
export async function createConsultant(ctx: Ctx, form: Form, photo: UploadedFile | null): Promise<Flash> {
  const { values, password, errors } = parse(form, true);
  if (photo) {
    const problem = imageError(photo);
    if (problem) errors.photo = problem;
  }
  if (!errors.email && (await emailTaken(ctx, values.email))) errors.email = "البريد الإلكتروني مسجل مسبقاً";
  if (Object.keys(errors).length) return failure(form, errors);

  const photoPath = photo ? await storeUpload(ctx, photo, "consultants") : null;
  const hash = await hashPassword(password);
  const now = nowOf(ctx);
  await ctx.db.transaction(async (tx) => {
    const [user] = await tx.insert(users).values({ name: values.name, email: values.email, phone: values.phone, password: hash, role: "counselor", createdAt: now, updatedAt: now }).returning({ id: users.id });
    await tx.insert(consultants).values({
      userId: user!.id,
      specialization: values.specialization,
      specializationAr: values.specializationAr,
      bio: values.bio,
      bioAr: values.bioAr,
      photo: photoPath,
      pricePer30Min: values.pricePer30Min,
      pricePer60Min: values.pricePer60Min,
      experienceYears: values.experienceYears,
      isActive: values.isActive,
      isFeatured: values.isFeatured,
      createdAt: now,
      updatedAt: now,
    });
  });
  return { success: "تم إضافة المستشار بنجاح" };
}

export async function updateConsultant(ctx: Ctx, id: number, form: Form, photo: UploadedFile | null): Promise<Flash> {
  const current = await adminConsultantOf(ctx.db, id);
  if (!current) throw new UserFacingError("المستشار غير موجود", 404);
  const [row] = await ctx.db.select({ userId: consultants.userId }).from(consultants).where(eq(consultants.id, id));

  const { values, password, errors } = parse(form, false);
  if (photo) {
    const problem = imageError(photo);
    if (problem) errors.photo = problem;
  }
  if (!errors.email && (await emailTaken(ctx, values.email, row!.userId))) errors.email = "البريد الإلكتروني مسجل مسبقاً";
  if (Object.keys(errors).length) return failure(form, errors);

  let photoPath = current.photo;
  if (photo) {
    await deleteUpload(ctx, current.photo);
    photoPath = await storeUpload(ctx, photo, "consultants");
  }
  const hash = password ? await hashPassword(password) : null;
  const now = nowOf(ctx);
  await ctx.db.transaction(async (tx) => {
    await tx.update(users).set({ name: values.name, email: values.email, phone: values.phone, ...(hash && { password: hash, passwordChangedAt: now }), updatedAt: now }).where(eq(users.id, row!.userId));
    await tx
      .update(consultants)
      .set({
        specialization: values.specialization,
        specializationAr: values.specializationAr,
        bio: values.bio,
        bioAr: values.bioAr,
        photo: photoPath,
        pricePer30Min: values.pricePer30Min,
        pricePer60Min: values.pricePer60Min,
        experienceYears: values.experienceYears,
        isActive: values.isActive,
        isFeatured: values.isFeatured,
        commissionRate: values.commissionRate,
        updatedAt: now,
      })
      .where(eq(consultants.id, id));
  });
  return { success: "تم تحديث بيانات المستشار بنجاح" };
}

/** Deleting the consultant's account cascades to the consultant, schedules and bookings. */
export async function deleteConsultant(ctx: Ctx, id: number): Promise<Flash> {
  const [row] = await ctx.db.select({ userId: consultants.userId, photo: consultants.photo }).from(consultants).where(eq(consultants.id, id));
  if (!row) throw new UserFacingError("المستشار غير موجود", 404);
  await deleteUpload(ctx, row.photo);
  await ctx.db.delete(users).where(eq(users.id, row.userId));
  return { success: "تم حذف المستشار بنجاح" };
}

export async function toggleConsultantActive(ctx: Ctx, id: number): Promise<Flash> {
  const [row] = await ctx.db.update(consultants).set({ isActive: sql`not ${consultants.isActive}`, updatedAt: nowOf(ctx) }).where(eq(consultants.id, id)).returning({ isActive: consultants.isActive });
  if (!row) throw new UserFacingError("المستشار غير موجود", 404);
  return { success: `تم ${row.isActive ? "تفعيل" : "تعطيل"} المستشار بنجاح` };
}

/** The `schedules[<day>][day_of_week|is_available|start_time|end_time]` fields. */
export function parseSchedules(form: Form): { day: number; available: boolean; start?: string; end?: string }[] {
  const days = new Map<number, { day: number; available: boolean; start?: string; end?: string }>();
  for (const [key, value] of Object.entries(form)) {
    const m = /^schedules\[(\d+)\]\[(day_of_week|is_available|start_time|end_time)\]$/.exec(key);
    if (!m || value === undefined) continue;
    const entry = days.get(Number(m[1])) ?? { day: Number(m[1]), available: false };
    if (m[2] === "day_of_week") entry.day = Number(value);
    else if (m[2] === "is_available") entry.available = checked(value);
    else if (value !== "") entry[m[2] === "start_time" ? "start" : "end"] = value;
    days.set(Number(m[1]), entry);
  }
  return [...days.values()].filter((d) => Number.isInteger(d.day) && d.day >= 0 && d.day <= 6);
}

/** Replaces the weekly schedule: only ticked days with both times are kept. */
export async function saveConsultantSchedule(ctx: Ctx, id: number, form: Form): Promise<Flash> {
  const rows = parseSchedules(form);
  if (!rows.length) return { errors: { schedules: "الجدول مطلوب" } };
  const [row] = await ctx.db.select({ id: consultants.id }).from(consultants).where(eq(consultants.id, id));
  if (!row) throw new UserFacingError("المستشار غير موجود", 404);

  const now = nowOf(ctx);
  await ctx.db.transaction(async (tx) => {
    await tx.delete(consultantSchedules).where(eq(consultantSchedules.consultantId, id));
    for (const d of rows) {
      if (!d.available || !d.start || !d.end || !TIME.test(d.start) || !TIME.test(d.end)) continue;
      await tx.insert(consultantSchedules).values({ consultantId: id, dayOfWeek: d.day, startTime: d.start, endTime: d.end, isAvailable: true, createdAt: now, updatedAt: now });
    }
  });
  return { success: "تم تحديث جدول المواعيد بنجاح" };
}
