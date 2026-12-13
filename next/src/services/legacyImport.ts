/**
 * One-time copy of the old Laravel (MySQL) database into Postgres.
 *
 * Generic on purpose: for every table it reads all rows, keeps the columns that exist on
 * both sides, converts each value to the Postgres column's type and inserts with the
 * original ids (so every relation still lines up), then moves the identity sequences.
 * Everything runs in one transaction: either all tables are copied or nothing changes.
 *
 * Not copied: payment_settings (encrypted with Laravel's APP_KEY, re-enter in the admin
 * panel), sessions, cache, jobs, migrations, password_reset_tokens, login codes.
 */
import { sql } from "drizzle-orm";
import type { Db } from "@/db";

/** Parents first (foreign keys), children last. */
export const IMPORT_ORDER = [
  "users",
  "consultants",
  "consultant_schedules",
  "assessments",
  "assessment_questions",
  "assessment_attempts",
  "bookings",
  "payments",
  "payment_transactions",
  "video_calls",
  "video_call_messages",
  "analysis_models",
  "book_chapters",
  "contact_messages",
  "content_items",
  "site_settings",
] as const;

export interface MysqlLike {
  query(sql: string): Promise<[unknown, unknown]>;
}

export interface PgColumn {
  name: string;
  type: string;
  nullable: boolean;
}

/** Laravel stored naive datetimes in its APP_TIMEZONE (Asia/Riyadh, UTC+3, no DST). */
export const SOURCE_OFFSET = "+03:00";

/** Converts one MySQL value (read with dateStrings) to what the Postgres column expects. */
export function convert(value: unknown, col: PgColumn): unknown {
  if (value === null || value === undefined) return null;
  if (col.type === "boolean") return value === true || value === 1 || value === "1" || String(value).toLowerCase() === "true";
  if (col.type === "json" || col.type === "jsonb") {
    if (typeof value === "string") {
      try {
        JSON.parse(value);
        return value;
      } catch {
        return JSON.stringify(value);
      }
    }
    return JSON.stringify(value);
  }
  if (col.type === "timestamp with time zone") {
    const s = String(value);
    if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}/.test(s) && !/[zZ]|[+-]\d{2}:?\d{2}$/.test(s)) return s.replace(" ", "T") + SOURCE_OFFSET;
    return s;
  }
  if (col.type === "date") return String(value).slice(0, 10);
  if (col.type === "time without time zone") return String(value).slice(0, 8);
  if (Buffer.isBuffer(value)) return value.toString("utf8");
  return value;
}

export interface TableReport {
  table: string;
  source: number;
  copied: number;
  skippedColumns: string[];
}

interface Plan {
  table: string;
  rows: Record<string, unknown>[];
  cols: PgColumn[];
  skipped: string[];
}

export async function importLegacy(db: Db, mysql: MysqlLike, opts: { dryRun: boolean }): Promise<TableReport[]> {
  const reports: TableReport[] = [];
  const plan: Plan[] = [];

  for (const table of IMPORT_ORDER) {
    const [exists] = (await mysql.query(`SHOW TABLES LIKE '${table}'`)) as [unknown[], unknown];
    if (exists.length === 0) {
      reports.push({ table, source: 0, copied: 0, skippedColumns: ["(table missing in MySQL)"] });
      continue;
    }
    const [rows] = (await mysql.query(`SELECT * FROM \`${table}\``)) as [Record<string, unknown>[], unknown];
    const colRes = await db.execute(
      sql`SELECT column_name AS name, data_type AS type, is_nullable = 'YES' AS nullable FROM information_schema.columns WHERE table_schema = 'public' AND table_name = ${table}`,
    );
    const pgCols = (colRes.rows as { name: string; type: string; nullable: boolean }[]).map((c) => ({ name: c.name, type: c.type, nullable: c.nullable }));
    const sourceCols = rows[0] ? Object.keys(rows[0]) : [];
    plan.push({
      table,
      rows,
      cols: pgCols.filter((c) => sourceCols.includes(c.name)),
      skipped: sourceCols.filter((c) => !pgCols.some((p) => p.name === c)),
    });
  }

  if (opts.dryRun) {
    return [...reports, ...plan.map((p) => ({ table: p.table, source: p.rows.length, copied: 0, skippedColumns: p.skipped }))];
  }

  await db.transaction(async (tx) => {
    // children first, so clearing a table never trips a foreign key
    for (const p of [...plan].reverse()) if (p.rows.length > 0) await tx.execute(sql.raw(`DELETE FROM "${p.table}"`));

    for (const p of plan) {
      let copied = 0;
      if (p.rows.length > 0 && p.cols.length > 0) {
        const names = sql.join(p.cols.map((c) => sql.identifier(c.name)), sql`, `);
        for (const row of p.rows) {
          const values = sql.join(p.cols.map((c) => sql`${convert(row[c.name], c)}`), sql`, `);
          await tx.execute(sql`INSERT INTO ${sql.identifier(p.table)} (${names}) OVERRIDING SYSTEM VALUE VALUES (${values})`);
          copied++;
        }
        if (p.cols.some((c) => c.name === "id")) {
          await tx.execute(sql.raw(`SELECT setval(pg_get_serial_sequence('"${p.table}"', 'id'), COALESCE((SELECT MAX(id) FROM "${p.table}"), 1))`));
        }
      }
      reports.push({ table: p.table, source: p.rows.length, copied, skippedColumns: p.skipped });
    }
  });

  return reports;
}
