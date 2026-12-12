"use server";

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { finish, formValues } from "@/lib/auth/actions-support";
import { canAccessAdmin, type Role } from "@/lib/auth/access";
import { currentUser, SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { routePath } from "@/lib/routes";
import { adminUpdateStatus } from "@/services/bookings";
import { createConsultant, saveConsultantSchedule } from "@/services/adminConsultants";
import { createAssessment, saveQuestions } from "@/services/adminAssessments";
import { createChapter } from "@/services/adminChapters";
import { createContent } from "@/services/adminContent";
import { createModel } from "@/services/adminModels";
import { LOGO_FIELDS, uploadLogos } from "@/services/adminSiteSettings";
import { deleteAttempt, updateAttempt } from "@/services/adminAttempts";
import { fileOf } from "@/services/uploads";
import { saveCommissionRate, saveGatewaySettings } from "@/services/adminFinance";
import { nowOf, UserFacingError } from "@/services/context";
import { updateClientProfile } from "@/services/profile";
import { runtimeContext } from "@/services/runtime";
import { withNotice } from "@/views/notices";

/** The signed-in admin (guests go to login, anyone else home with a message). */
async function adminFromSession() {
  const ctx = runtimeContext();
  const request = new Request("http://internal/", { headers: { cookie: (await cookies()).toString() } });
  const user = await currentUser(ctx.db, request, nowOf(ctx));
  if (!user) redirect(routePath("login"));
  if (!canAccessAdmin({ role: user.role as Role })) redirect(withNotice(routePath("home"), "admin_denied"));
  return { ctx, user };
}

/** PUT {admin}/profile (the form posts to its own page URL) */
export async function saveAdminProfileAction(data: FormData): Promise<void> {
  const { ctx, user } = await adminFromSession();
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  await finish({ redirect: routePath("admin.profile"), flash: await updateClientProfile(ctx, user.id, formValues(data), token) });
}

/** PUT {admin}/bookings/{booking} */
export async function updateBookingAction(data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  const form = formValues(data);
  const id = /^[1-9]\d{0,9}$/.test(form.booking_id ?? "") ? Number(form.booking_id) : 0;
  const back = routePath("admin.bookings.show", { booking: id });
  try {
    await adminUpdateStatus(ctx, id, form.status ?? "", (form.consultant_notes ?? "").trim() || null);
  } catch (error) {
    if (!(error instanceof UserFacingError)) throw error;
    await finish({ redirect: back, flash: { error: error.message } });
    return;
  }
  await finish({ redirect: back, flash: { success: "تم تحديث الحجز بنجاح" } });
}

/** POST {admin}/consultants (the create form posts from its own page; the index page owns that URL) */
export async function createConsultantAction(data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  const flash = await createConsultant(ctx, formValues(data), await fileOf(data, "photo"));
  await finish({ redirect: flash.errors ? routePath("admin.consultants.create") : routePath("admin.consultants.index"), flash });
}

/** PUT {admin}/consultants/{id}/schedule (bound to the consultant id by its page) */
export async function saveConsultantScheduleAction(consultantId: number, data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  const flash = await saveConsultantSchedule(ctx, consultantId, formValues(data));
  await finish({ redirect: routePath("admin.consultants.schedule", { consultant: consultantId }), flash });
}

/** PUT {admin}/finance/settings (same URL as its page) */
export async function saveCommissionAction(data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  await finish({ redirect: routePath("admin.finance.settings"), flash: await saveCommissionRate(ctx, formValues(data)) });
}

/** PUT {admin}/payment-settings (same URL as its page) */
export async function saveGatewayAction(data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  const flash = await saveGatewaySettings(ctx, formValues(data));
  await finish({ redirect: routePath("admin.payment-settings.index"), flash });
}

/** POST {admin}/assessments (the create form posts from its own page; the index page owns that URL) */
export async function createAssessmentAction(data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  const flash = await createAssessment(ctx, formValues(data));
  await finish({ redirect: flash.errors ? routePath("admin.assessments.create") : routePath("admin.assessments.index"), flash });
}

/** POST {admin}/book-chapters (same: the index page owns the URL) */
export async function createChapterAction(data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  const flash = await createChapter(ctx, formValues(data), await fileOf(data, "cover"));
  await finish({ redirect: flash.errors ? routePath("admin.book-chapters.create") : routePath("admin.book-chapters.index"), flash });
}

/** PUT {admin}/attempts/{id} (bound to the id by the result's page) */
export async function updateAttemptAction(id: number, data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  try {
    await finish({ redirect: routePath("admin.attempts.show", { id }), flash: await updateAttempt(ctx, id, formValues(data)) });
  } catch (error) {
    if (error instanceof UserFacingError && error.status === 404) notFound();
    throw error;
  }
}

/** DELETE {admin}/attempts/{id} (from the list and from the result's page) */
export async function deleteAttemptAction(id: number, data: FormData): Promise<void> {
  void data;
  const { ctx } = await adminFromSession();
  try {
    await finish({ redirect: routePath("admin.attempts.index"), flash: await deleteAttempt(ctx, id) });
  } catch (error) {
    if (error instanceof UserFacingError && error.status === 404) notFound();
    throw error;
  }
}

/** POST {admin}/assessments/{id}/questions (bound to the id by the questions page, which owns that URL) */
export async function saveQuestionsAction(assessmentId: number, data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  try {
    await finish({ redirect: routePath("admin.assessments.questions", { assessment: assessmentId }), flash: await saveQuestions(ctx, assessmentId, formValues(data)) });
  } catch (error) {
    if (error instanceof UserFacingError && error.status === 404) notFound();
    throw error;
  }
}

/** POST {admin}/content/{type} (bound to the type by the create page; the index page owns that URL) */
export async function createContentAction(type: string, data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  const flash = await createContent(ctx, type, formValues(data), await fileOf(data, "image"));
  await finish({ redirect: routePath("admin.content.index", { type }), flash });
}

/** POST {admin}/logo (the logo page owns that URL) */
export async function uploadLogoAction(data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  const files = Object.fromEntries(await Promise.all(Object.keys(LOGO_FIELDS).map(async (key) => [key, await fileOf(data, key)] as const)));
  await finish({ redirect: routePath("admin.logo.index"), flash: await uploadLogos(ctx, files) });
}

/** POST {admin}/analysis-models (the index page owns that URL) */
export async function createModelAction(data: FormData): Promise<void> {
  const { ctx } = await adminFromSession();
  const flash = await createModel(ctx, formValues(data), await fileOf(data, "excel_file"));
  await finish({ redirect: flash.errors ? routePath("admin.analysis-models.create") : routePath("admin.analysis-models.index"), flash });
}
