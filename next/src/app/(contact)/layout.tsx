import type { ReactNode } from "react";
import { PublicShell } from "@/views/RootHtml";

/** The contact page hides the newsletter strip (@section('hide_newsletter') in the old view). */
export default function ContactLayout({ children }: { children: ReactNode }) {
  return <PublicShell hideNewsletter>{children}</PublicShell>;
}
