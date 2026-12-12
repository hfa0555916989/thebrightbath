import type { ReactNode } from "react";
import { PublicShell } from "@/views/RootHtml";

/** A chapter page hides the newsletter strip (@section('hide_newsletter') in book/show.blade.php). */
export default function BookLayout({ children }: { children: ReactNode }) {
  return <PublicShell hideNewsletter>{children}</PublicShell>;
}
