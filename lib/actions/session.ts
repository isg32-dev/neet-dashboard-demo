"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { PlanSlug } from "@/lib/access/features";
import { getCurrentUser } from "@/lib/auth/user";
import { clearMockSession, findOrCreateMockUser, setMockSession } from "@/lib/data/session";
import { getProfile, setPlanForDemo } from "@/lib/data/student";
import { mockDb } from "@/lib/mock/store";
import { isMock } from "@/lib/mode";

/** Mock-only auth actions (see MOCKDATA.md). Deleted when Neon Auth is wired. */
function assertMock() {
  if (!isMock) throw new Error("Mock auth is only available with APP_MODE=mock.");
}

const safeNext = (next: string | null | undefined) => (next && next.startsWith("/") && !next.startsWith("//") ? next : null);

async function landingFor(userId: string, next: string | null) {
  const u = mockDb().users.find((x) => x.id === userId)!;
  if (u.role !== "student") return next?.startsWith("/admin") ? next : "/admin";
  const p = await getProfile(userId);
  if (p && !p.onboarded && !p.skippedOnboarding) return next?.startsWith("/app/") ? `/app/onboarding?next=${encodeURIComponent(next)}` : "/app/onboarding";
  return next && !next.startsWith("/admin") ? next : "/app";
}

export async function signInAsPersona(personaId: string, next?: string | null) {
  assertMock();
  const u = mockDb().users.find((x) => x.id === personaId);
  if (!u) throw new Error("Unknown persona");
  await setMockSession(u.id);
  redirect(await landingFor(u.id, safeNext(next)));
}

export type AuthState = { error: string | null };

/** Email form in mock mode: any email + any 8+ char password works. Unknown emails become new students. */
export async function mockEmailAuth(_prev: AuthState, form: FormData): Promise<AuthState> {
  assertMock();
  const mode = String(form.get("mode"));
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const name = String(form.get("name") ?? "");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  const exists = mockDb().users.some((u) => u.email === email.toLowerCase());
  if (mode === "signup" && exists) return { error: "An account with this email exists. Log in instead?" };
  const blocked = mockDb().users.find((u) => u.email === email.toLowerCase())?.blocked;
  if (blocked) return { error: "Your account is disabled. Contact support." };
  const { user } = findOrCreateMockUser(email, name);
  await setMockSession(user.id);
  redirect(await landingFor(user.id, safeNext(String(form.get("next") ?? ""))));
}

export async function mockGoogle(next?: string | null) {
  assertMock();
  const { user } = findOrCreateMockUser("google.student@demo.test", "Google Demo Student");
  const u = mockDb().users.find((x) => x.id === user.id)!;
  u.method = "google";
  await setMockSession(user.id);
  redirect(await landingFor(user.id, safeNext(next)));
}

export async function signOutAction() {
  if (isMock) await clearMockSession();
  redirect("/");
}

/** Demo bar: switch persona without logging out. */
export async function switchPersona(personaId: string) {
  assertMock();
  await setMockSession(personaId);
  const u = mockDb().users.find((x) => x.id === personaId)!;
  redirect(u.role === "student" ? "/app" : "/admin");
}

/** Demo bar: change the current student's plan instantly to show locks opening and closing. */
export async function setDemoPlan(plan: PlanSlug) {
  assertMock();
  const u = await getCurrentUser();
  if (!u || u.role !== "student") return;
  await setPlanForDemo(u.id, plan);
  revalidatePath("/app", "layout");
}
