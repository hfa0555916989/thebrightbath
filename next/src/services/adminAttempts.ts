import { eq } from "drizzle-orm";
import { attemptOf, type AttemptRow } from "@/db/adminAssessments";
import { assessmentAttempts, users } from "@/db/schema";
import { dateInZone } from "@/lib/time";
import { type Flash } from "@/views/flash";
import { nowOf, UserFacingError, type Ctx } from "./context";

export type Form = Record<string, string | undefined>;

const STATUSES = ["completed", "viewed", "reviewed"];

/** AttemptController::show — opening a new result marks it as viewed. Returns the row as the page shows it. */
export async function openAttempt(ctx: Ctx, id: number): Promise<AttemptRow | null> {
  const attempt = await attemptOf(ctx.db, id);
  if (!attempt) return null;
  if (attempt.status === "completed") {
    await ctx.db.update(assessmentAttempts).set({ status: "viewed", updatedAt: nowOf(ctx) }).where(eq(assessmentAttempts.id, id));
    return { ...attempt, status: "viewed" };
  }
  return attempt;
}

/** PUT {admin}/attempts/{id} */
export async function updateAttempt(ctx: Ctx, id: number, form: Form): Promise<Flash> {
  if (!(await attemptOf(ctx.db, id))) throw new UserFacingError("النتيجة غير موجودة", 404);

  const counselor = (form.counselor_id ?? "").trim();
  const notes = (form.counselor_notes ?? "").trim();
  const status = form.status ?? "";
  let counselorId: number | null = null;
  if (counselor !== "") {
    const found = /^[1-9]\d{0,9}$/.test(counselor) ? await ctx.db.select({ id: users.id }).from(users).where(eq(users.id, Number(counselor))) : [];
    if (!found.length) return { error: "المستشار المحدد غير موجود" };
    counselorId = Number(counselor);
  }
  if ([...notes].length > 5000) return { error: "الملاحظات طويلة جدًا (الحد 5000 حرف)" };
  if (!STATUSES.includes(status)) return { error: "حالة النتيجة غير صحيحة" };

  await ctx.db
    .update(assessmentAttempts)
    .set({ counselorId, counselorNotes: notes || null, status: status as "completed", updatedAt: nowOf(ctx) })
    .where(eq(assessmentAttempts.id, id));
  return { success: "تم تحديث البيانات بنجاح" };
}

/** DELETE {admin}/attempts/{id} */
export async function deleteAttempt(ctx: Ctx, id: number): Promise<Flash> {
  const removed = await ctx.db.delete(assessmentAttempts).where(eq(assessmentAttempts.id, id)).returning({ id: assessmentAttempts.id });
  if (!removed.length) throw new UserFacingError("النتيجة غير موجودة", 404);
  return { success: "تم حذف المحاولة بنجاح" };
}

// ── CSV export ─────────────────────────────────────────────────────────

/** PHP's fputcsv quoting: fields with a delimiter, quote, space, tab or line break are enclosed. */
const csvField = (value: string | number | null): string => {
  const s = value === null ? "" : String(value);
  return /[,"\n\r\t ]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

const HEADER = ["الرقم", "الاسم", "البريد الإلكتروني", "الهاتف", "الاختبار", "النتيجة", "الحالة", "المستشار", "ملاحظات المستشار", "التاريخ"];

/** UTF-8 BOM + header + one line per attempt, as AttemptController::export streamed it. */
export function attemptsCsv(rows: AttemptRow[]): string {
  const lines = [HEADER.map(csvField).join(",")];
  for (const r of rows) {
    lines.push(
      [r.id, r.client_name, r.client_email, r.client_phone, r.assessment_name, r.type_code, r.status, r.counselor_name ?? "-", r.counselor_notes ?? "-", r.created_at.format("Y-m-d H:i")].map(csvField).join(","),
    );
  }
  return "﻿" + lines.join("\n") + "\n";
}

/** assessment_attempts_2026-12-12_09-30-00.csv (the site's local time) */
export function exportFilename(now: Date): string {
  const time = new Date(now.getTime()).toLocaleTimeString("en-GB", { timeZone: process.env.APP_TIMEZONE ?? "Asia/Riyadh", hour12: false }).replace(/:/g, "-");
  return `assessment_attempts_${dateInZone(now)}_${time}.csv`;
}
