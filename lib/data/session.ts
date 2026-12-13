import "server-only";

import { cookies } from "next/headers";

import { mockDb } from "@/lib/mock/store";
import { PERSONAS } from "@/lib/mock/seed-people";
import type { CurrentUser } from "./types";
import { now } from "./runtime";

/** Mock-only session: a cookie holding a user id from the mock store (see MOCKDATA.md). */
export const MOCK_COOKIE = "neet_mock_user";

export async function getMockSessionUser(): Promise<CurrentUser | null> {
  const id = (await cookies()).get(MOCK_COOKIE)?.value;
  if (!id) return null;
  const u = mockDb().users.find((x) => x.id === id);
  if (!u || u.blocked) return null;
  u.lastActiveAt = now();
  return { id: u.id, email: u.email, name: u.name, role: u.role };
}

export async function setMockSession(userId: string) {
  const role = mockDb().users.find((u) => u.id === userId)?.role ?? "student";
  const jar = await cookies();
  jar.set(MOCK_COOKIE, userId, { httpOnly: true, sameSite: "lax", path: "/" });
  // Readable by proxy.ts only as an optimistic hint; requireStaff() re-checks the store.
  jar.set(`${MOCK_COOKIE}_role`, role, { httpOnly: true, sameSite: "lax", path: "/" });
}

export async function clearMockSession() {
  const jar = await cookies();
  jar.delete(MOCK_COOKIE);
  jar.delete(`${MOCK_COOKIE}_role`);
}

/** Mock sign-in by email: an existing demo user, or a new Free student (sent to onboarding). */
export function findOrCreateMockUser(email: string, name?: string) {
  const db = mockDb();
  const e = email.trim().toLowerCase();
  let u = db.users.find((x) => x.email === e);
  let created = false;
  if (!u) {
    created = true;
    u = { id: `u-${++db.seq}`, email: e, name: name?.trim() || e.split("@")[0]!, role: "student", method: "email", phone: null, blocked: false, joinedAt: now(), lastActiveAt: now() };
    db.users.push(u);
    db.profiles.push({
      userId: u.id, neetYear: 2027, score: null, rank: null, rankKind: null, course: "MBBS", category: "GN", pwd: false, domicile: null,
      gender: null, preferredCounsellings: ["MCC_AIQ"], alerts: "instant", alertTypes: { announcements: true, deadlines: true, content: true, plan: true },
      onboarded: false, skippedOnboarding: false,
    });
  }
  return { user: u, created };
}

export const personas = () => PERSONAS.map((p) => ({ ...p, user: mockDb().users.find((u) => u.id === p.id)! }));
