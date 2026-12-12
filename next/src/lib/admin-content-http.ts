import { NextResponse } from "next/server";
import { formData, guarded, stringsOf } from "@/lib/admin-consultants-http";
import { withAdmin } from "@/lib/admin-http";
import { backOf } from "@/lib/auth/http";
import { idOf } from "@/lib/booking-http";
import { routePath } from "@/lib/routes";
import { deleteContent, reorderContent, toggleContent, updateContent } from "@/services/adminContent";
import { SECTIONS, saveSiteSettings } from "@/services/adminSiteSettings";
import type { Ctx } from "@/services/context";
import { fileOf } from "@/services/uploads";

const methodOf = (data: FormData, verb: string): string => (verb === "POST" ? String(data.get("_method") ?? "").toUpperCase() : verb);
const notAllowed = () => new NextResponse("Method Not Allowed", { status: 405 });

/** PUT / DELETE {admin}/content/{type}/{id} (forms send POST + _method) */
export const contentResourceHandler = (ctx: Ctx, request: Request, type: string, id: string, verb: "POST" | "PUT" | "DELETE") =>
  withAdmin(ctx, request, async () => {
    const data = verb === "DELETE" ? new FormData() : await formData(request);
    const method = methodOf(data, verb);
    const itemId = idOf(id);
    const index = routePath("admin.content.index", { type });
    if (method === "PUT" || method === "PATCH") {
      const back = backOf(request, routePath("admin.content.edit", { type, id: itemId }));
      return guarded(request, back, async () => updateContent(ctx, itemId, stringsOf(data), await fileOf(data, "image")), index);
    }
    if (method === "DELETE") return guarded(request, backOf(request, index), () => deleteContent(ctx, itemId), backOf(request, index));
    return notAllowed();
  });

/** PATCH {admin}/content/{type}/{id}/toggle (forms send POST + _method=PATCH) */
export const contentToggleHandler = (ctx: Ctx, request: Request, type: string, id: string, verb: "POST" | "PATCH") =>
  withAdmin(ctx, request, async () => {
    const data = verb === "POST" ? await formData(request) : new FormData();
    if (methodOf(data, verb) !== "PATCH") return notAllowed();
    const back = backOf(request, routePath("admin.content.index", { type }));
    return guarded(request, back, () => toggleContent(ctx, idOf(id)), back);
  });

/** POST {admin}/content/{type}/reorder — JSON `{ids: [...]}` from the drag-and-drop list */
export const contentReorderHandler = (ctx: Ctx, request: Request) =>
  withAdmin(ctx, request, async () => {
    let ids: unknown;
    try {
      ids = ((await request.json()) as { ids?: unknown }).ids;
    } catch {
      ids = (await formData(request)).getAll("ids[]");
    }
    await reorderContent(ctx, ids);
    return NextResponse.json({ success: true });
  });

/** PUT {admin}/site-settings/{section} */
export const siteSettingsHandler = (ctx: Ctx, request: Request, section: string, verb: "POST" | "PUT") =>
  withAdmin(ctx, request, async () => {
    if (!SECTIONS[section]) return new NextResponse("Not Found", { status: 404 });
    const data = await formData(request);
    const method = methodOf(data, verb);
    if (method !== "PUT" && method !== "PATCH") return notAllowed();
    const files = Object.fromEntries(await Promise.all([...new Set((SECTIONS[section]?.images ?? []))].map(async (key) => [key, await fileOf(data, key)] as const)));
    const back = backOf(request, routePath("admin.site-settings.index"));
    return guarded(request, back, async () => (await saveSiteSettings(ctx, section, stringsOf(data), files)) ?? { error: "غير موجود" }, back);
  });
