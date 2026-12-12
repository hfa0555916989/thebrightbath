import { NextResponse } from "next/server";
import { attemptsForExport } from "@/db/adminAssessments";
import { formData, guarded, stringsOf } from "@/lib/admin-consultants-http";
import { withAdmin } from "@/lib/admin-http";
import { backOf } from "@/lib/auth/http";
import { go, idOf } from "@/lib/booking-http";
import { routePath } from "@/lib/routes";
import { deleteChapter, updateChapter } from "@/services/adminChapters";
import { deleteQuestion, saveQuestions, updateAssessment } from "@/services/adminAssessments";
import { attemptsCsv, exportFilename } from "@/services/adminAttempts";
import { nowOf, type Ctx } from "@/services/context";
import { fileOf } from "@/services/uploads";

const methodOf = (data: FormData, verb: string): string => (verb === "POST" ? String(data.get("_method") ?? "").toUpperCase() : verb);
const notAllowed = () => new NextResponse("Method Not Allowed", { status: 405 });

/** PUT {admin}/assessments/{id} (forms send POST + _method=PUT; the old resource had no show/destroy) */
export const assessmentResourceHandler = (ctx: Ctx, request: Request, id: string, verb: "POST" | "PUT") =>
  withAdmin(ctx, request, async () => {
    const data = await formData(request);
    const method = methodOf(data, verb);
    if (method !== "PUT" && method !== "PATCH") return notAllowed();
    const assessmentId = idOf(id);
    const back = backOf(request, routePath("admin.assessments.edit", { assessment: assessmentId }));
    return guarded(request, back, async () => updateAssessment(ctx, assessmentId, stringsOf(data), await fileOf(data, "image")), routePath("admin.assessments.index"));
  });

/** POST {admin}/assessments/{id}/questions — saves, then goes back to the questions page */
export const questionsStoreHandler = (ctx: Ctx, request: Request, id: string) =>
  withAdmin(ctx, request, async () => {
    const assessmentId = idOf(id);
    const to = routePath("admin.assessments.questions", { assessment: assessmentId });
    return guarded(request, backOf(request, to), async () => saveQuestions(ctx, assessmentId, stringsOf(await formData(request))), to);
  });

/** DELETE {admin}/assessments/{id}/questions/{question} (forms send POST + _method=DELETE) */
export const questionDeleteHandler = (ctx: Ctx, request: Request, id: string, question: string, verb: "POST" | "DELETE") =>
  withAdmin(ctx, request, async () => {
    const data = verb === "POST" ? await formData(request) : new FormData();
    if (methodOf(data, verb) !== "DELETE") return notAllowed();
    const assessmentId = idOf(id);
    const to = routePath("admin.assessments.questions", { assessment: assessmentId });
    return guarded(request, backOf(request, to), () => deleteQuestion(ctx, assessmentId, idOf(question)), to);
  });

/** PUT / DELETE {admin}/book-chapters/{id} */
export const chapterResourceHandler = (ctx: Ctx, request: Request, id: string, verb: "POST" | "PUT" | "DELETE") =>
  withAdmin(ctx, request, async () => {
    const data = verb === "DELETE" ? new FormData() : await formData(request);
    const method = methodOf(data, verb);
    const chapterId = idOf(id);
    const index = routePath("admin.book-chapters.index");
    if (method === "PUT" || method === "PATCH") {
      const back = backOf(request, routePath("admin.book-chapters.edit", { book_chapter: chapterId }));
      return guarded(request, back, async () => updateChapter(ctx, chapterId, stringsOf(data), await fileOf(data, "cover")), index);
    }
    if (method === "DELETE") return guarded(request, backOf(request, index), () => deleteChapter(ctx, chapterId), backOf(request, index));
    return notAllowed();
  });

/** GET {admin}/attempts/export — the filtered results as a CSV download */
export const attemptsExportHandler = (ctx: Ctx, request: Request) =>
  withAdmin(ctx, request, async () => {
    const q = new URL(request.url).searchParams;
    const rows = await attemptsForExport(ctx.db, { assessment: q.get("assessment") ?? "", status: q.get("status") ?? "", from_date: q.get("from_date") ?? "", to_date: q.get("to_date") ?? "" });
    return new NextResponse(attemptsCsv(rows), {
      headers: { "content-type": "text/csv; charset=UTF-8", "content-disposition": `attachment; filename="${exportFilename(nowOf(ctx))}"` },
    });
  });
