import { and, eq } from "drizzle-orm";
import { consultants, consultantSchedules, users } from "@/db/schema";
import { normalizeEmail } from "@/lib/auth/login-code";
import { approveBooking, rejectBooking } from "@/services/bookings";
import { safeOld, type Flash } from "@/views/flash";
import { nowOf, UserFacingError, type Ctx } from "./context";

const TIME = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Form = Record<string, string | undefined>;

/** The `schedule[<day>][available|start_time|end_time]` fields of the schedule form. */
export function parseSchedule(form: Form): Record<number, { available: boolean; start_time?: string; end_time?: string }> {
  const out: Record<number, { available: boolean; start_time?: string; end_time?: string }> = {};
  for (const [key, value] of Object.entries(form)) {
    const m = /^schedule\[(\d+)\]\[(available|start_time|end_time)\]$/.exec(key);
    if (!m) continue;
    const day = Number(m[1]);
    if (day > 6) continue;
    const entry = (out[day] ??= { available: false });
    if (m[2] === "available") entry.available = true;
    else if (value !== undefined && value !== "") entry[m[2] as "start_time" | "end_time"] = value;
  }
  return out;
}

/** ConsultantController::updateSchedule — one row per weekday, created on first save. */
export async function updateSchedule(ctx: Ctx, consultantId: number, form: Form): Promise<Flash> {
  const days = parseSchedule(form);
  for (const data of Object.values(days)) {
    if ((data.start_time && !TIME.test(data.start_time)) || (data.end_time && !TIME.test(data.end_time))) return { error: "وقت غير صحيح" };
  }

  for (const [day, data] of Object.entries(days)) {
    const values = { isAvailable: data.available, startTime: data.start_time ?? "09:00", endTime: data.end_time ?? "17:00" };
    const [existing] = await ctx.db
      .select({ id: consultantSchedules.id })
      .from(consultantSchedules)
      .where(and(eq(consultantSchedules.consultantId, consultantId), eq(consultantSchedules.dayOfWeek, Number(day))))
      .limit(1);
    if (existing) await ctx.db.update(consultantSchedules).set(values).where(eq(consultantSchedules.id, existing.id));
    else await ctx.db.insert(consultantSchedules).values({ consultantId, dayOfWeek: Number(day), ...values });
  }
  return { success: "تم تحديث جدول المواعيد بنجاح" };
}

const LIMITS = { bank_name: 100, bank_account_name: 255, bank_account_number: 50, bank_iban: 34, phone: 20, specialization: 255, name: 255 } as const;

/** ConsultantController::updateProfile. (The old code wrote name/phone to a table without those columns and always failed.) */
export async function updateConsultantProfile(ctx: Ctx, consultantId: number, userId: number, form: Form): Promise<Flash> {
  const errors: Record<string, string> = {};
  const text = (key: string) => (form[key] ?? "").trim();

  if (!text("name")) errors.name = "الاسم مطلوب";
  if (!text("specialization")) errors.specialization = "التخصص مطلوب";
  for (const [field, max] of Object.entries(LIMITS)) if (text(field).length > max) errors[field] ??= `الحد الأقصى ${max} حرفًا`;
  if (text("bio").length > 1000) errors.bio = "الحد الأقصى 1000 حرف";
  if (Object.keys(errors).length) return { errors, old: safeOld(form) };

  await ctx.db.update(users).set({ name: text("name"), phone: text("phone") || null, updatedAt: nowOf(ctx) }).where(eq(users.id, userId));
  await ctx.db
    .update(consultants)
    .set({
      specialization: text("specialization"),
      bio: text("bio") || null,
      bankName: text("bank_name") || null,
      bankAccountName: text("bank_account_name") || null,
      bankAccountNumber: text("bank_account_number") || null,
      bankIban: text("bank_iban") || null,
    })
    .where(eq(consultants.id, consultantId));
  return { success: "تم تحديث الملف الشخصي بنجاح" };
}

/** Where booking and session emails go (empty = the account email). */
export async function updateNotificationEmail(ctx: Ctx, consultantId: number, form: Form): Promise<Flash> {
  const value = normalizeEmail(form.notification_email ?? "");
  if (value && (!EMAIL.test(value) || value.length > 255)) return { errors: { notification_email: "البريد الإلكتروني غير صحيح" }, old: safeOld(form) };
  await ctx.db.update(consultants).set({ notificationEmail: value || null }).where(eq(consultants.id, consultantId));
  return { success: "تم حفظ بريد الإشعارات" };
}

/** approve / reject: the messages of ConsultantController. */
export async function decide(ctx: Ctx, action: "approve" | "reject", bookingId: number, userId: number, reason?: string): Promise<Flash> {
  try {
    if (action === "approve") {
      const status = await approveBooking(ctx, bookingId, userId);
      return { success: status === "confirmed" ? "تم قبول الحجز وتأكيده، وأُرسل التأكيد لك وللعميل" : "تم قبول الحجز وإشعار العميل بالدفع" };
    }
    await rejectBooking(ctx, bookingId, userId, reason);
    return { success: "تم رفض الحجز وإشعار العميل" };
  } catch (error) {
    if (error instanceof UserFacingError && error.status !== 403) return { error: error.message };
    throw error;
  }
}
