import { redirect } from "next/navigation";
import { adminContext } from "@/lib/admin-page";
import { routePath } from "@/lib/routes";

export const dynamic = "force-dynamic";

/** Site settings live in the CMS; this URL is kept for old links. */
export default async function Page() {
  await adminContext();
  redirect(routePath("admin.site-settings.index"));
}
