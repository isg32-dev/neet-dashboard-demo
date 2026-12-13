import "server-only";

import { redirect } from "next/navigation";

import type { Role } from "@/generated/prisma/client";
import { auth } from "@/lib/auth/server";
import { getMockSessionUser } from "@/lib/data/session";
import { db } from "@/lib/db";
import { isMock } from "@/lib/mode";

export type CurrentUser = { id: string; email: string; name: string | null; role: Role };

/**
 * The signed-in person, or null. Upserts our own User row by email the first time a
 * Neon Auth session is seen (no webhook), like hemm's ensureUser.
 * Reads the request, so with Cache Components any caller must sit inside <Suspense>.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (isMock) return getMockSessionUser();
  const { data: session } = await auth.getSession();
  const authUser = session?.user;
  const email = authUser?.email?.toLowerCase();
  if (!authUser || !email) return null;
  const user = await db.user.upsert({
    where: { email },
    create: { email, name: authUser.name ?? null, image: authUser.image ?? null },
    update: { lastActiveAt: new Date() },
    select: { id: true, email: true, name: true, role: true, blocked: true },
  });
  if (user.blocked) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

/** For student pages and Server Actions: redirects to /login when signed out. */
export async function requireUser(next?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  return user;
}

/** For admin pages and every admin Server Action (proxy.ts alone is not enough). */
export async function requireStaff(level: "admin" | "super_admin" = "admin"): Promise<CurrentUser> {
  const user = await requireUser("/admin");
  const ok = level === "admin" ? user.role !== "student" : user.role === "super_admin";
  if (!ok) redirect(level === "admin" ? "/app" : "/admin");
  return user;
}
