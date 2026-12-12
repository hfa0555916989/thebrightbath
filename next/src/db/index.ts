import { Pool } from "@neondatabase/serverless";
import type { PgAsyncDatabase } from "drizzle-orm/pg-core";
import { drizzle } from "drizzle-orm/neon-serverless";

/**
 * Any Postgres Drizzle database: Neon in production, PGlite in tests. The data layer
 * only ever takes this type, so tests run the real queries against a real Postgres.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = PgAsyncDatabase<any>;

let cached: Db | undefined;

/**
 * Production connection (Neon over WebSockets: unlike the HTTP driver it supports the
 * interactive transactions and row locks the payment flow relies on).
 */
export function getDb(): Db {
  if (!cached) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    cached = drizzle({ client: new Pool({ connectionString: url }) });
  }
  return cached;
}
