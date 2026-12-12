import { PGlite } from "@electric-sql/pglite";
import { getTableName, is, sql } from "drizzle-orm";
import { PgTable } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { fileURLToPath } from "node:url";
import type { Db } from "@/db";
import * as schema from "@/db/schema";

const MIGRATIONS = fileURLToPath(new URL("../../drizzle", import.meta.url));

/**
 * A real Postgres (PGlite, in-process) with the production migrations applied.
 * One per test file; call resetDb() in beforeEach for a clean slate.
 */
export async function createTestDb() {
  const client = new PGlite();
  const db = drizzle({ client });
  await migrate(db, { migrationsFolder: MIGRATIONS });

  return { db: db as unknown as Db, close: () => client.close() };
}

const TABLES = Object.values(schema).filter((value) => is(value, PgTable)).map((table) => getTableName(table as PgTable));

export async function resetDb(db: Db): Promise<void> {
  await db.execute(sql.raw(`TRUNCATE ${TABLES.map((t) => `"${t}"`).join(", ")} RESTART IDENTITY CASCADE`));
}
