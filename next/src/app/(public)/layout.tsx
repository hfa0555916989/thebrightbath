import type { ReactNode } from "react";
import { PublicShell } from "@/views/RootHtml";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <PublicShell>{children}</PublicShell>;
}
