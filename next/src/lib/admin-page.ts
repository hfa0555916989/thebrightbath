import "server-only";
import { redirect } from "next/navigation";
import { getDb } from "@/db";
import { openAttemptCount } from "@/db/admin";
import { canAccessAdmin, type Role } from "@/lib/auth/access";
import { requireUser } from "@/lib/auth/guard";
import { routePath } from "@/lib/routes";
import { withNotice } from "@/views/notices";
import type { View } from "@/views/context";

/** The `auth` + `admin` middleware for a page: guests go to login, everyone else but admins goes home with a message. */
export async function adminContext(): Promise<{ view: View; newAttemptsCount: number }> {
  const view = await requireUser();
  if (!canAccessAdmin({ role: view.user.role as Role })) redirect(withNotice(routePath("home"), "admin_denied"));
  return { view, newAttemptsCount: await openAttemptCount(getDb()) };
}
