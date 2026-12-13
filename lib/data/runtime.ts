import "server-only";

import { connection } from "next/server";

import { MOCK_NOW } from "@/lib/mock/clock";
import { isMock } from "@/lib/mode";

/**
 * Every lib/data read starts with `await live()`: mock state is mutable, so with Cache Components the
 * read must be request-time (callers render inside <Suspense>). In real mode, functions not yet
 * wired to Prisma throw so nothing silently shows demo data.
 */
export async function live() {
  await connection();
  if (!isMock) throw new Error("This data function is not wired to the database yet (see MOCKDATA.md).");
}

/** "Now" for business rules: the fixed mock clock in mock mode, real time otherwise. */
export const now = () => (isMock ? new Date(MOCK_NOW) : new Date());
