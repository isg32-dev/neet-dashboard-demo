/**
 * Make an existing user staff. The person must have signed in once first.
 *   npm run admin:promote -- you@example.com            (admin)
 *   npm run admin:promote -- you@example.com --super    (super admin)
 * Targets the dev branch by default; PRISMA_TARGET=production for prod (see prisma.config.ts).
 */
import { existsSync } from "node:fs";

import { PrismaNeon } from "@prisma/adapter-neon";
import { config } from "dotenv";

import { PrismaClient } from "../generated/prisma/client";

const files = process.env.PRISMA_TARGET === "production" ? [".env.local"] : [".env.development.local", ".env.local"];
for (const path of files) if (existsSync(path)) config({ path, quiet: true });

const email = process.argv.find((a) => a.includes("@"))?.toLowerCase();
const role = process.argv.includes("--super") ? "super_admin" : "admin";
if (!email) throw new Error("Usage: npm run admin:promote -- you@example.com [--super]");

const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL! }) });
db.user
  .update({ where: { email }, data: { role } })
  .then((u) => console.log(`${u.email} is now ${u.role}.`))
  .catch(() => console.error(`No user ${email}. Sign in once on the site, then run this again.`))
  .finally(() => db.$disconnect());
