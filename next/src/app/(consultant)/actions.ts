"use server";

import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { consultantOfUser } from "@/db/consultantPanel";
import { finish, formValues } from "@/lib/auth/actions-support";
import { currentUser } from "@/lib/auth/session-cookie";
import { routePath } from "@/lib/routes";
import { nowOf } from "@/services/context";
import { updateConsultantProfile, updateSchedule } from "@/services/consultantPanel";
import { runtimeContext } from "@/services/runtime";

/** The signed-in consultant (guests go to login; users without a consultant record get a 404, the old 403). */
async function consultantFromSession() {
  const ctx = runtimeContext();
  const request = new Request("http://internal/", { headers: { cookie: (await cookies()).toString() } });
  const user = await currentUser(ctx.db, request, nowOf(ctx));
  if (!user) redirect(routePath("login"));
  const consultant = await consultantOfUser(ctx.db, user.id);
  if (!consultant) notFound();
  return { ctx, user, consultant };
}

/** PUT /consultant/schedule (the form posts to its own page URL) */
export async function saveScheduleAction(data: FormData): Promise<void> {
  const { ctx, consultant } = await consultantFromSession();
  await finish({ redirect: routePath("consultant.schedule"), flash: await updateSchedule(ctx, consultant.id, formValues(data)) });
}

/** PUT /consultant/profile */
export async function saveProfileAction(data: FormData): Promise<void> {
  const { ctx, user, consultant } = await consultantFromSession();
  await finish({ redirect: routePath("consultant.profile"), flash: await updateConsultantProfile(ctx, consultant.id, user.id, formValues(data)) });
}
