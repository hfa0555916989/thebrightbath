"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { finish, formValues } from "@/lib/auth/actions-support";
import { currentUser, SESSION_COOKIE } from "@/lib/auth/session-cookie";
import { routePath } from "@/lib/routes";
import { runtimeContext } from "@/services/runtime";
import { updateClientProfile } from "@/services/profile";
import { nowOf } from "@/services/context";

/** PUT /profile: the profile form posts to its own page URL (a Server Action). */
export async function updateProfileAction(data: FormData): Promise<void> {
  const ctx = runtimeContext();
  const request = new Request("http://internal/", { headers: { cookie: (await cookies()).toString() } });
  const user = await currentUser(ctx.db, request, nowOf(ctx));
  if (!user) redirect(routePath("login"));
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  const flash = await updateClientProfile(ctx, user.id, formValues(data), token);
  await finish({ redirect: routePath("client.profile"), flash });
}
