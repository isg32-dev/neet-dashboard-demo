import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "@/generated/prisma/client";
import { isMock, MOCK_PLACEHOLDERS } from "@/lib/mode";

/**
 * Prisma over Neon's serverless driver, using the pooled connection string
 * (DATABASE_URL). Migrations use the direct URL; see prisma.config.ts.
 * One client per server process: reused across hot reloads in development.
 */
function create() {
  const connectionString = isMock ? MOCK_PLACEHOLDERS.databaseUrl : process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set (see .env.example).");
  return new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });
}

const globalForDb = globalThis as unknown as { db?: PrismaClient };

export const db = globalForDb.db ?? create();
if (process.env.NODE_ENV !== "production") globalForDb.db = db;
