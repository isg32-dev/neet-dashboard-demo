import { existsSync } from "node:fs";

import { config } from "dotenv";
import { defineConfig } from "prisma/config";

/*
 * The Prisma CLI does not read Next.js env files, so load them here. By default
 * it targets the Neon `dev` branch (.env.development.local wins because dotenv
 * never overrides a variable that is already set). To run against production,
 * deliberately set PRISMA_TARGET=production, which reads only .env.local:
 *
 *   PRISMA_TARGET=production npx prisma migrate deploy
 */
const files =
  process.env.PRISMA_TARGET === "production" ? [".env.local"] : [".env.development.local", ".env.local"];
for (const path of files) if (existsSync(path)) config({ path, quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "tsx prisma/seed.ts" },
  datasource: {
    // Migrations need the direct (unpooled) connection; the app itself uses the pooled one.
    // Empty string keeps `prisma generate` working in CI where no database is configured.
    url: process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL ?? "",
  },
});
