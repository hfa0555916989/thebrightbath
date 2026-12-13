import { timingSafeEqual } from "node:crypto";
import mysql from "mysql2/promise";
import { getDb } from "@/db";
import { importLegacy } from "@/services/legacyImport";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * TEMPORARY: one-time copy of the old Laravel database. Needs IMPORT_TOKEN and
 * OLD_MYSQL_URL; both env vars and this route are removed once the data is in.
 * ?token=...  (&dry=1 only counts the rows).
 */
export async function GET(request: Request) {
  const expected = process.env.IMPORT_TOKEN;
  const url = new URL(request.url);
  const given = url.searchParams.get("token") ?? "";
  const ok = !!expected && given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  if (!ok) return new Response("Not found", { status: 404 });

  const source = process.env.OLD_MYSQL_URL;
  if (!source) return Response.json({ error: "OLD_MYSQL_URL is not set" }, { status: 500 });

  let conn: Awaited<ReturnType<typeof mysql.createConnection>> | undefined;
  try {
    conn = await mysql.createConnection({ uri: source, dateStrings: true, connectTimeout: 60_000, ssl: { rejectUnauthorized: false } });
    const report = await importLegacy(getDb(), conn, { dryRun: url.searchParams.get("dry") === "1" });
    return Response.json({ ok: true, report });
  } catch (error) {
    const e = error as { message?: string; code?: string };
    return Response.json({ ok: false, code: e.code ?? null, error: e.message ?? String(error) }, { status: 500 });
  } finally {
    await conn?.end().catch(() => undefined);
  }
}
