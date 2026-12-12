import { NextResponse } from "next/server";
import { formData, guarded, stringsOf } from "@/lib/admin-consultants-http";
import { withAdmin } from "@/lib/admin-http";
import { backOf } from "@/lib/auth/http";
import { idOf } from "@/lib/booking-http";
import { routePath } from "@/lib/routes";
import type { Ctx } from "@/services/context";
import { deleteModel, reorderModels, toggleModel, updateModel } from "@/services/adminModels";
import { fileOf } from "@/services/uploads";

const methodOf = (data: FormData, verb: string): string => (verb === "POST" ? String(data.get("_method") ?? "").toUpperCase() : verb);
const notAllowed = () => new NextResponse("Method Not Allowed", { status: 405 });

/** PUT / DELETE {admin}/analysis-models/{id} (forms send POST + _method) */
export const modelResourceHandler = (ctx: Ctx, request: Request, id: string, verb: "POST" | "PUT" | "DELETE") =>
  withAdmin(ctx, request, async () => {
    const data = verb === "DELETE" ? new FormData() : await formData(request);
    const method = methodOf(data, verb);
    const modelId = idOf(id);
    const index = routePath("admin.analysis-models.index");
    if (method === "PUT" || method === "PATCH") {
      const back = backOf(request, routePath("admin.analysis-models.edit", { analysis_model: modelId }));
      return guarded(request, back, async () => updateModel(ctx, modelId, stringsOf(data), await fileOf(data, "excel_file")), index);
    }
    if (method === "DELETE") return guarded(request, backOf(request, index), () => deleteModel(ctx, modelId), index);
    return notAllowed();
  });

/** PATCH {admin}/analysis-models/{id}/toggle-active (forms send POST + _method=PATCH) */
export const modelToggleHandler = (ctx: Ctx, request: Request, id: string, verb: "POST" | "PATCH") =>
  withAdmin(ctx, request, async () => {
    const data = verb === "POST" ? await formData(request) : new FormData();
    if (methodOf(data, verb) !== "PATCH") return notAllowed();
    const back = backOf(request, routePath("admin.analysis-models.index"));
    return guarded(request, back, () => toggleModel(ctx, idOf(id)), back);
  });

/** POST {admin}/analysis-models/reorder — JSON `{order: [ids]}`; 422 with the errors when invalid */
export const modelReorderHandler = (ctx: Ctx, request: Request) =>
  withAdmin(ctx, request, async () => {
    let order: unknown;
    try {
      order = ((await request.json()) as { order?: unknown }).order;
    } catch {
      order = (await formData(request)).getAll("order[]");
    }
    const result = await reorderModels(ctx, order);
    if (!result.ok) return NextResponse.json({ message: "البيانات المرسلة غير صالحة", errors: result.errors }, { status: 422 });
    return NextResponse.json({ success: true });
  });
