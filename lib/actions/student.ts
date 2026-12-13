"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { PlanSlug } from "@/lib/access/features";
import { getAccess } from "@/lib/access";
import { requireUser } from "@/lib/auth/user";
import { searchAll } from "@/lib/data/catalog";
import {
  countApplicationClick,
  markAnnouncementRead,
  recordEbookOpen,
  recordPlay,
  toggleReminder,
  toggleWatched,
  toggleWebinarReminder,
} from "@/lib/data/content";
import { countCollegeMatches, runCollegePrediction, runRankPrediction } from "@/lib/data/predictor";
import {
  cancelUpgradeRequest,
  createUpgradeRequest,
  deleteAccount,
  deletePrediction,
  markNotificationsRead,
  reorderShortlist,
  saveCollegePrediction,
  saveRankPrediction,
  setCompare,
  setShortlistNote,
  toggleCompare,
  toggleShortlist,
  updateProfile,
  updateUser,
} from "@/lib/data/student";
import { clearMockSession } from "@/lib/data/session";
import { addContactMessage } from "@/lib/data/admin";
import type { CollegeInputs, Course, Profile } from "@/lib/data/types";

/** Every student write. Each re-checks the session (proxy.ts is only optimistic) and the plan. */

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string; locked?: boolean };

export async function searchAction(q: string) {
  await requireUser();
  return searchAll(q);
}

export async function markNotificationsReadAction(id?: string) {
  const u = await requireUser();
  await markNotificationsRead(u.id, id);
  revalidatePath("/app", "layout");
}

// ---------- onboarding & profile ----------

/** `next` (from a sign-up hand-off such as the public college predictor) wins over /app. */
export async function completeOnboarding(data: Partial<Profile>, skip = false, next?: string) {
  const u = await requireUser();
  if (skip) await updateProfile(u.id, { skippedOnboarding: true });
  else {
    let rank = data.rank ?? null;
    let rankKind: Profile["rankKind"] = rank ? "official" : null;
    if (!rank && data.score != null) {
      const r = await runRankPrediction(data.score, data.category ?? null, !!data.pwd);
      if (r) {
        rank = r.expected;
        rankKind = "estimated";
        await saveRankPrediction(u.id, { score: data.score, category: data.category ?? null, pwd: !!data.pwd }, r);
      }
    }
    await updateProfile(u.id, { ...data, rank, rankKind, onboarded: true });
  }
  redirect(next && next.startsWith("/app/") && !next.startsWith("//") ? next : "/app");
}

export async function saveProfileSection(section: "personal" | "neet" | "eligibility" | "preferences", data: Record<string, unknown>): Promise<ActionResult> {
  const u = await requireUser();
  if (section === "personal") await updateUser(u.id, { name: String(data.name ?? "").trim() || undefined, phone: (data.phone as string) || null });
  else await updateProfile(u.id, data as Partial<Profile>);
  revalidatePath("/app", "layout");
  return { ok: true, message: "Saved" };
}

export async function deleteMyAccount(confirm: string): Promise<ActionResult> {
  const u = await requireUser();
  if (confirm !== "DELETE") return { ok: false, error: "Type DELETE to confirm." };
  await deleteAccount(u.id);
  await clearMockSession();
  redirect("/");
}

// ---------- predictors ----------

export async function rankPredictAction(score: number, category: string | null, pwd: boolean) {
  if (!Number.isInteger(score) || score < 0 || score > 720) return { ok: false as const, error: "Enter a score between 0 and 720" };
  const r = await runRankPrediction(score, category, pwd);
  if (!r) return { ok: false as const, error: "Rank predictor will be available soon." };
  // Logged-in students get it saved to history (public P2 works without login).
  const { getCurrentUser } = await import("@/lib/auth/user");
  const u = await getCurrentUser();
  if (u) {
    await saveRankPrediction(u.id, { score, category, pwd }, r);
    revalidatePath("/app", "layout");
  }
  return { ok: true as const, result: r };
}

export async function setOfficialRank(rank: number): Promise<ActionResult> {
  const u = await requireUser();
  if (!Number.isInteger(rank) || rank < 1) return { ok: false, error: "Enter your All India Rank." };
  await updateProfile(u.id, { rank, rankKind: "official" });
  revalidatePath("/app", "layout");
  return { ok: true, message: "Official rank saved. Predictions now use it." };
}

/** Public P3: count only, never college names. */
export async function publicCollegeCount(inputs: CollegeInputs) {
  if (!Number.isInteger(inputs.rank) || inputs.rank < 1) return null;
  return countCollegeMatches(inputs);
}

export async function collegePredictAction(inputs: CollegeInputs) {
  const u = await requireUser();
  const access = await getAccess(u.id);
  if (access.limit("college_predictor_counsellings") === "aiq_only" && inputs.counselling !== "MCC_AIQ")
    return { ok: false as const, error: "State counsellings are part of the Predictor plan.", locked: true };
  const limit = access.limit("college_predictor_results") === "top5" ? 5 : null;
  const result = await runCollegePrediction(inputs, limit);
  await saveCollegePrediction(u.id, inputs, result.counts);
  revalidatePath("/app", "layout");
  return { ok: true as const };
}

export async function deletePredictionAction(id: string) {
  const u = await requireUser();
  await deletePrediction(u.id, id);
  revalidatePath("/app/predictors/history");
}

// ---------- shortlist & compare ----------

export async function toggleShortlistAction(collegeId: string): Promise<ActionResult & { on?: boolean }> {
  const u = await requireUser();
  if (!(await getAccess(u.id)).can("shortlist_compare")) return { ok: false, error: "Shortlisting is part of the Predictor plan", locked: true };
  const on = await toggleShortlist(u.id, collegeId);
  revalidatePath("/app", "layout");
  return { ok: true, on, message: on ? "Added to shortlist" : "Removed from shortlist" };
}

export async function reorderShortlistAction(ids: string[]) {
  const u = await requireUser();
  await reorderShortlist(u.id, ids);
  revalidatePath("/app/shortlist");
}

export async function shortlistNoteAction(collegeId: string, note: string) {
  const u = await requireUser();
  await setShortlistNote(u.id, collegeId, note);
}

export async function toggleCompareAction(collegeId: string): Promise<ActionResult> {
  const u = await requireUser();
  if (!(await getAccess(u.id)).can("shortlist_compare")) return { ok: false, error: "Compare is part of the Predictor plan", locked: true };
  const ok = await toggleCompare(u.id, collegeId);
  revalidatePath("/app", "layout");
  return ok ? { ok: true } : { ok: false, error: "Remove one to add another (max 4)." };
}

export async function setCompareAction(ids: string[]) {
  const u = await requireUser();
  await setCompare(u.id, ids);
  revalidatePath("/app", "layout");
}

// ---------- updates & learning ----------

export async function readAnnouncementAction(id: string | "all") {
  const u = await requireUser();
  await markAnnouncementRead(u.id, id);
  revalidatePath("/app", "layout");
}

export async function toggleReminderAction(id: string) {
  const u = await requireUser();
  const on = await toggleReminder(u.id, id);
  revalidatePath("/app/applications");
  const emails = (await getAccess(u.id)).can("email_alerts");
  return { on, message: on ? (emails ? "We'll email you the day before it closes" : "Reminder set (in-app)") : "Reminder removed" };
}

export async function applicationClickAction(id: string) {
  await countApplicationClick(id);
}

export async function ebookEventAction(id: string, kind: "open" | "download") {
  const u = await requireUser();
  await recordEbookOpen(u.id, id, kind);
}

export async function videoPlayAction(id: string) {
  const u = await requireUser();
  await recordPlay(u.id, id);
}

export async function toggleWatchedAction(id: string) {
  const u = await requireUser();
  await toggleWatched(u.id, id);
  revalidatePath("/app/videos", "layout");
}

export async function webinarReminderAction(id: string) {
  const u = await requireUser();
  await toggleWebinarReminder(u.id, id);
  revalidatePath("/app/webinars", "layout");
}

// ---------- plan ----------

export async function requestUpgradeAction(plan: PlanSlug, contact: "email" | "phone", message: string): Promise<ActionResult> {
  const u = await requireUser();
  if (plan === "free") return { ok: false, error: "Choose a paid plan." };
  await createUpgradeRequest(u.id, plan, contact, message.slice(0, 500));
  revalidatePath("/app", "layout");
  return { ok: true, message: "Request sent. Our team will contact you." };
}

export async function cancelUpgradeAction() {
  const u = await requireUser();
  await cancelUpgradeRequest(u.id);
  revalidatePath("/app", "layout");
}

// ---------- public ----------

export async function contactAction(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || message.length < 5) return { ok: false, error: "Fill in your name, a valid email and a message." };
  await addContactMessage({ name, email, message: message.slice(0, 2000) });
  return { ok: true, message: "Thanks! We'll reply within one working day." };
}

export type CourseInput = Course;
