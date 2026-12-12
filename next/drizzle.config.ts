import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // Only needed for `npm run db:migrate` (production/staging); generate works without it.
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
