import { readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { INTERNAL_ADMIN_SEGMENT, resolveAdminPath } from "@/lib/admin-path";
import { CRON_JOBS } from "@/lib/cron-jobs";
import { routeManifest } from "@/lib/route-manifest";

const APP = fileURLToPath(new URL("../src/app", import.meta.url));
const norm = (uri: string) => uri.replace(/\{[^}]+\}/g, "{}").replace(/\/+$/, "") || "/";

/** src/app/(group)/booking/[booking]/pay/route.ts → /booking/{booking}/pay */
function uriOf(file: string): string {
  const segments = relative(APP, file)
    .split(sep)
    .slice(0, -1)
    .filter((s) => !/^\(.*\)$/.test(s))
    .map((s) => (s === INTERNAL_ADMIN_SEGMENT ? "{ADMIN_PATH}" : s.replace(/^\[(\.\.\.)?(\w+)\]$/, "{$2}")));
  return "/" + segments.join("/");
}

function pages(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) return pages(full);
    return /^(page|route)\.(tsx?|jsx?)$/.test(entry) ? [full] : [];
  });
}

describe("Next لا يقدّم رابطًا لم يكن في الموقع القديم", () => {
  /** Vercel-only plumbing with no Laravel page behind it (the Laravel scheduler ran these in-process). */
  const INFRA = [...CRON_JOBS.map((job) => job.path), "/api/import-legacy" /* TEMPORARY: one-time data copy, removed after the import */];
  const known = new Set([...routeManifest.map((r) => norm(r.uri)), ...INFRA]);

  it("كل page وroute في src/app يقابل رابطًا موجودًا في Laravel", () => {
    const invented = pages(APP)
      .map((file) => ({ file: relative(APP, file), uri: norm(uriOf(file)) }))
      .filter(({ uri }) => !known.has(uri));

    expect(invented).toEqual([]);
  });
});

describe("مسار الإدارة", () => {
  it("المسار الحقيقي يُحوَّل إلى المجلد الداخلي مع الباقي كما هو", () => {
    expect(resolveAdminPath("/control-panel", "control-panel")).toEqual({ action: "rewrite", to: "/internal-admin" });
    expect(resolveAdminPath("/control-panel/bookings/7", "control-panel")).toEqual({ action: "rewrite", to: "/internal-admin/bookings/7" });
  });

  it("مسار مخصص من ADMIN_PATH، والمسار القديم يعود عاديًا", () => {
    expect(resolveAdminPath("/bp-admin-7k2/finance", "bp-admin-7k2")).toEqual({ action: "rewrite", to: "/internal-admin/finance" });
    expect(resolveAdminPath("/control-panel", "bp-admin-7k2")).toBeNull();
  });

  it("لا يلتقط مسارًا يبدأ بنفس الحروف فقط", () => {
    expect(resolveAdminPath("/control-panels", "control-panel")).toBeNull();
    expect(resolveAdminPath("/x/control-panel", "control-panel")).toBeNull();
  });

  it("الوصول المباشر إلى المجلد الداخلي مرفوض", () => {
    expect(resolveAdminPath("/internal-admin", "control-panel")).toEqual({ action: "not_found" });
    expect(resolveAdminPath("/internal-admin/bookings", "control-panel")).toEqual({ action: "not_found" });
  });

  it("الصفحات العامة لا تتأثر", () => {
    expect(resolveAdminPath("/", "control-panel")).toBeNull();
    expect(resolveAdminPath("/about", "control-panel")).toBeNull();
  });
});
