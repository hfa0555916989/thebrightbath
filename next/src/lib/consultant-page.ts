import "server-only";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { consultantOfUser, pendingRequestCount, type PanelConsultant } from "@/db/consultantPanel";
import { requireUser } from "@/lib/auth/guard";
import type { View } from "@/views/context";

/** Signed-in user who is a consultant (anyone else: 404, the old site's 403), plus the sidebar badge count. */
export async function panelContext(): Promise<{ view: View; consultant: PanelConsultant; pendingCount: number }> {
  const view = await requireUser();
  const db = getDb();
  const consultant = await consultantOfUser(db, view.user.id);
  if (!consultant) notFound();
  return { view, consultant, pendingCount: await pendingRequestCount(db, consultant.id) };
}
