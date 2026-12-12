import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/admin-http";
import { backOf } from "@/lib/auth/http";
import { go, idOf } from "@/lib/booking-http";
import { routePath } from "@/lib/routes";
import { deleteConsultant, toggleConsultantActive, updateConsultant } from "@/services/adminConsultants";
import { UserFacingError, type Ctx } from "@/services/context";
import { fileOf } from "@/services/uploads";
import type { Flash } from "@/views/flash";

export async function formData(request: Request): Promise<FormData> {
  try {
    return await request.formData();
  } catch {
    return new FormData();
  }
}

export const stringsOf = (data: FormData): Record<string, string> => Object.fromEntries([...data.entries()].filter((e): e is [string, string] => typeof e[1] === "string"));

/** A missing consultant is a 404; any other user-facing refusal goes back to the page as an error. */
export async function guarded(request: Request, back: string, run: () => Promise<Flash>, ok: string): Promise<NextResponse> {
  try {
    const flash = await run();
    return go(request, flash.errors ? back : ok, flash);
  } catch (error) {
    if (!(error instanceof UserFacingError)) throw error;
    if (error.status === 404) return new NextResponse("Not Found", { status: 404 });
    return go(request, back, { error: error.message });
  }
}

/**
 * PUT / DELETE {admin}/consultants/{id}. Forms send POST with `_method`; the old route
 * resource answered all three, so a real PUT or DELETE works too.
 */
export const consultantResourceHandler = (ctx: Ctx, request: Request, id: string, verb: "POST" | "PUT" | "DELETE") =>
  withAdmin(ctx, request, async () => {
    const data = await formData(request);
    const method = verb === "POST" ? String(data.get("_method") ?? "").toUpperCase() : verb;
    const consultantId = idOf(id);
    const index = routePath("admin.consultants.index");

    if (method === "PUT" || method === "PATCH") {
      const back = backOf(request, routePath("admin.consultants.edit", { consultant: consultantId }));
      return guarded(request, back, async () => updateConsultant(ctx, consultantId, stringsOf(data), await fileOf(data, "photo")), index);
    }
    if (method === "DELETE") return guarded(request, backOf(request, index), () => deleteConsultant(ctx, consultantId), index);
    return new NextResponse("Method Not Allowed", { status: 405 });
  });

/** PATCH {admin}/consultants/{id}/toggle-active (forms send POST + _method=PATCH) */
export const toggleActiveHandler = (ctx: Ctx, request: Request, id: string) =>
  withAdmin(ctx, request, async () => {
    const back = backOf(request, routePath("admin.consultants.index"));
    return guarded(request, back, () => toggleConsultantActive(ctx, idOf(id)), back);
  });
