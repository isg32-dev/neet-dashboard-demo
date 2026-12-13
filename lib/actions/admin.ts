"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { Feature, Grant, PlanSlug } from "@/lib/access/features";
import { audit } from "@/lib/audit";
import { requireStaff } from "@/lib/auth/user";
import * as A from "@/lib/data/admin";
import * as C from "@/lib/data/content";
import { runCollegePrediction } from "@/lib/data/predictor";
import { setMockSession } from "@/lib/data/session";
import type { Announcement, Application, College, CollegeInputs, Counselling, Course, Ebook, EmailTemplate, ImportKind, PlanInfo, PredictorSettings, Role, Settings, SiteContent, Video, Webinar, Playlist } from "@/lib/data/types";
import { parseSheet } from "@/lib/import/excel";
import { validateCutoffs, validateMarksRank, validateSeatMatrix, type Course as ImportCourse } from "@/lib/import/validate";
import { isMock } from "@/lib/mode";

/**
 * Every staff write. Each re-checks the role (proxy.ts is only optimistic) and is logged with audit().
 * Super-admin-only actions pass "super_admin" to requireStaff().
 */

export type Result = { ok: true; message?: string; id?: string } | { ok: false; error: string };
const ok = (message?: string, id?: string): Result => ({ ok: true, message, id });
const refresh = (...paths: string[]) => paths.forEach((p) => revalidatePath(p, "layout"));

// ---------- students & plans ----------

export async function assignPlanAction(input: { userIds: string[]; plan: PlanSlug; startsAt: string; endsAt: string | null; note: string; sendEmail: boolean }): Promise<Result> {
  const me = await requireStaff();
  if (!input.userIds.length) return { ok: false, error: "Pick at least one student." };
  await A.assignPlan(input.userIds, input.plan, new Date(input.startsAt), input.endsAt ? new Date(input.endsAt) : null, input.note, me.id, input.sendEmail);
  refresh("/admin", "/app");
  return ok(`${input.plan === "free" ? "Moved to Free" : "Plan assigned"} for ${input.userIds.length} student${input.userIds.length > 1 ? "s" : ""}${input.sendEmail ? " · activation email sent (demo)" : ""}`);
}

export async function extendPlanAction(userId: string, days: number): Promise<Result> {
  const me = await requireStaff();
  await A.extendPlan(userId, days, me.id);
  refresh("/admin", "/app");
  return ok(`Extended by ${days} days`);
}

export async function revokePlanAction(userId: string, reason: string): Promise<Result> {
  const me = await requireStaff();
  if (!reason.trim()) return { ok: false, error: "Give a reason." };
  await A.revokePlan(userId, reason, me.id);
  refresh("/admin", "/app");
  return ok("Plan revoked");
}

export async function setBlockedAction(ids: string[], blocked: boolean): Promise<Result> {
  const me = await requireStaff();
  await A.setBlocked(ids, blocked, me.id);
  refresh("/admin");
  return ok(blocked ? `Blocked ${ids.length}` : `Unblocked ${ids.length}`);
}

export async function dismissRequestAction(id: string, reason: string): Promise<Result> {
  const me = await requireStaff();
  await A.dismissRequest(id, reason || "No reason given", me.id);
  refresh("/admin");
  return ok("Request dismissed");
}

export async function sendEmailAction(ids: string[], templateKey: string): Promise<Result> {
  const me = await requireStaff();
  await audit({ actorId: me.id, action: "send_email", entity: "EmailTemplate", entityId: templateKey, summary: `Sent “${templateKey}” to ${ids.length} students (demo)` });
  return ok(`Email queued for ${ids.length} students (demo: nothing is sent)`);
}

export async function passwordResetAction(userId: string): Promise<Result> {
  const me = await requireStaff();
  await audit({ actorId: me.id, action: "password_reset", entity: "User", entityId: userId, summary: "Sent password reset (demo)" });
  return ok("Password reset email sent (demo)");
}

/** "View as this student": read-only in the real app; in the demo it switches the session and is logged. */
export async function viewAsAction(userId: string) {
  const me = await requireStaff();
  await audit({ actorId: me.id, action: "view_as", entity: "User", entityId: userId, summary: "Viewed the app as this student" });
  if (isMock) await setMockSession(userId);
  redirect("/app");
}

export async function bulkPreviewAction(emailsText: string) {
  await requireStaff();
  const emails = [...new Set(emailsText.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter((e) => e.includes("@")))];
  const found = await A.findUsersByEmail(emails);
  return found.map((f) => ({ email: f.email, userId: f.user?.id ?? null, name: f.user?.name ?? null }));
}

export async function setMessageHandledAction(id: string, handled: boolean): Promise<Result> {
  await requireStaff();
  await A.setMessageHandled(id, handled);
  refresh("/admin");
  return ok(handled ? "Marked handled" : "Marked open");
}

// ---------- staff (S) ----------

export async function inviteStaffAction(email: string, role: Role): Promise<Result> {
  const me = await requireStaff("super_admin");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "Enter a valid email." };
  await A.inviteStaff(email, role, me.id);
  refresh("/admin/staff");
  return ok(`Invite sent to ${email} (demo)`);
}

export async function updateStaffAction(userId: string, patch: { role?: Role; blocked?: boolean }): Promise<Result> {
  const me = await requireStaff("super_admin");
  const err = await A.updateStaff(userId, patch, me.id);
  if (err) return { ok: false, error: err };
  refresh("/admin/staff");
  return ok("Saved");
}

export async function savePlansAction(plans: PlanInfo[], grants: Record<PlanSlug, Record<Feature, Grant>>): Promise<Result> {
  const me = await requireStaff("super_admin");
  await A.savePlansAndGrants(plans, grants, me.id);
  refresh("/admin", "/app", "/pricing");
  return ok("Plans and access saved. Changes apply straight away.");
}

// ---------- colleges & counsellings ----------

export async function saveCollegeAction(c: College): Promise<Result> {
  const me = await requireStaff();
  if (!c.name.trim()) return { ok: false, error: "Name is required." };
  const all = await import("@/lib/data/catalog").then((m) => m.listColleges({ includeUnpublished: true }));
  for (const [counselling, code] of Object.entries(c.codes)) {
    const clash = code && all.find((x) => x.id !== c.id && x.codes[counselling]?.toUpperCase() === code.toUpperCase());
    if (clash) return { ok: false, error: `Code ${code} is already used by ${clash.name} in ${counselling}.` };
  }
  if (!c.id) c.id = `col-${crypto.randomUUID().slice(0, 8)}`;
  if (!c.slug) c.slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  await A.saveCollege(c, me.id);
  refresh("/admin/colleges", "/app");
  return ok("College saved", c.id);
}

export async function setCollegesPublishedAction(ids: string[], published: boolean): Promise<Result> {
  const me = await requireStaff();
  await A.setCollegesPublished(ids, published, me.id);
  refresh("/admin/colleges", "/app");
  return ok(published ? "Published" : "Unpublished");
}

export async function saveCounsellingAction(c: Counselling): Promise<Result> {
  const me = await requireStaff();
  if (!c.code.trim() || !c.name.trim()) return { ok: false, error: "Code and name are required." };
  if (!c.rounds.length || !c.seatTypes.length || !c.categories.length) return { ok: false, error: "Add at least one round, seat type and category." };
  await A.saveCounselling(c, me.id);
  refresh("/admin/counsellings", "/app");
  return ok("Counselling saved");
}

// ---------- data ----------

export async function updateCutoffAction(id: string, closing: number, opening: number | null): Promise<Result> {
  const me = await requireStaff();
  if (!Number.isInteger(closing) || closing < 1) return { ok: false, error: "Closing rank must be a whole number." };
  await A.updateCutoff(id, closing, opening, me.id);
  refresh("/admin/data/cutoffs", "/app");
  return ok("Cutoff updated (logged)");
}

export async function deleteCutoffsAction(ids: string[]): Promise<Result> {
  const me = await requireStaff();
  await A.deleteCutoffs(ids, me.id);
  refresh("/admin/data/cutoffs", "/app");
  return ok(`Deleted ${ids.length} rows`);
}

export async function updateMarksRankAction(year: number, patch: { useInPredictor?: boolean; totalCandidates?: number; point?: { score: number; rank: number } }): Promise<Result> {
  const me = await requireStaff();
  await A.updateMarksRank(year, patch, me.id);
  refresh("/admin/data/marks-rank");
  return ok("Saved");
}

export async function savePredictorSettingsAction(s: PredictorSettings): Promise<Result> {
  const me = await requireStaff("super_admin");
  const sum = Object.values(s.yearWeights).reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 1) > 0.001) return { ok: false, error: `Year weights must add up to 100% (now ${Math.round(sum * 100)}%).` };
  if (s.goodPct >= s.mayPct) return { ok: false, error: "The Good threshold must be below the May get threshold." };
  await A.savePredictorSettings(s, me.id);
  refresh("/admin/predictor-settings", "/app");
  return ok("Settings saved. Predictions use them straight away.");
}

/** A11 test panel: run the college predictor with the draft settings, without saving them. */
export async function testPredictorAction(inputs: CollegeInputs, draft: PredictorSettings) {
  await requireStaff();
  const [cur, next] = await Promise.all([runCollegePrediction(inputs), runCollegePrediction(inputs, null, draft)]);
  return { current: cur.counts, draft: next.counts, sample: next.rows.slice(0, 12).map((r) => ({ name: r.name, seatType: r.seatTypeName, closing: r.mainClosing, chance: r.chance, before: cur.rows.find((x) => x.key === r.key)?.chance ?? null })) };
}

// ---------- imports (A7–A10) ----------

/**
 * Upload → parse (exceljs) → validate → stored as a preview batch. Real mode will keep the same flow,
 * storing rows in ImportBatch/ImportRow instead of memory.
 */
export async function uploadImportAction(form: FormData): Promise<Result> {
  const me = await requireStaff();
  const kind = String(form.get("kind")) as ImportKind;
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose an Excel file (.xlsx)." };
  if (file.size > 5 * 1024 * 1024) return { ok: false, error: "File is larger than 5 MB." };
  const counselling = kind === "marks_rank" ? null : String(form.get("counselling") || "");
  const year = Number(form.get("year"));
  const round = kind === "cutoff" ? String(form.get("round") || "") : null;
  const course = (kind === "marks_rank" ? null : String(form.get("course") || "MBBS")) as Course | null;
  const source = String(form.get("source") || "").slice(0, 200);
  if (!year || (kind !== "marks_rank" && !counselling) || (kind === "cutoff" && !round)) return { ok: false, error: "Choose the counselling, year, round and course first." };

  let parsed;
  try {
    parsed = await parseSheet(kind, await file.arrayBuffer());
  } catch {
    return { ok: false, error: "Couldn’t read that file. Is it an .xlsx made from our template?" };
  }
  if (parsed.missingColumns.length) return { ok: false, error: `Missing columns: ${parsed.missingColumns.join(", ")}. Download the template and copy your data into it.` };

  let report;
  if (kind === "cutoff") {
    const ref = await A.getImportRef(counselling!);
    report = validateCutoffs(parsed.rows, ref, { course: course as ImportCourse, year }, await A.lastYearClosing(counselling!, year, round!, course!));
  } else if (kind === "seat_matrix") {
    report = validateSeatMatrix(parsed.rows, await A.getImportRef(counselling!), { course: course as ImportCourse });
  } else report = validateMarksRank(parsed.rows);

  const id = await A.createImportPreview({ kind, counselling, year, round, course, source, report }, me.id);
  await audit({ actorId: me.id, action: "upload", entity: "ImportBatch", entityId: id, summary: `Uploaded ${file.name} (${report.total} rows)` });
  refresh("/admin/data/imports");
  return ok("Uploaded", id);
}

export async function buildTemplateAction(kind: ImportKind, scopeLabel: string) {
  await requireStaff();
  const { buildTemplate } = await import("@/lib/import/excel");
  return Buffer.from(await buildTemplate(kind, scopeLabel)).toString("base64");
}

export async function matchImportCollegeAction(importId: string, code: string, collegeId: string): Promise<Result> {
  const me = await requireStaff();
  await A.matchImportCollege(importId, code, collegeId, me.id);
  revalidatePath(`/admin/data/imports/${importId}`);
  return ok(`Matched ${code}`);
}

export async function publishImportAction(id: string): Promise<Result> {
  const me = await requireStaff();
  const err = await A.publishImport(id, me.id);
  if (err) return { ok: false, error: err };
  refresh("/admin", "/app");
  return ok("Published. Predictions now use the new data.");
}

export async function rollbackImportAction(id: string): Promise<Result> {
  const me = await requireStaff();
  await A.rollbackImport(id, me.id);
  refresh("/admin", "/app");
  return ok("Rolled back to the data before this import.");
}

export async function discardImportAction(id: string): Promise<Result> {
  const me = await requireStaff();
  await A.discardImport(id, me.id);
  refresh("/admin/data/imports");
  return ok("Preview discarded");
}

// ---------- content (A12–A16) ----------

type AnnInput = Omit<Announcement, "id" | "views" | "clicks" | "notified" | "publishedAt"> & { id?: string; notify: boolean; publishAt?: string | null };

export async function saveAnnouncementAction(input: AnnInput): Promise<Result> {
  const me = await requireStaff();
  if (!input.title.trim()) return { ok: false, error: "Title is required." };
  if (input.status === "scheduled" && !input.publishAt) return { ok: false, error: "Pick a date and time to schedule." };
  const id = await C.saveAnnouncement({ ...input, publishAt: input.publishAt ? new Date(input.publishAt) : null });
  await audit({ actorId: me.id, action: input.id ? "update" : "create", entity: "Announcement", entityId: id, summary: `${input.status === "published" ? "Published" : input.status === "scheduled" ? "Scheduled" : "Saved draft of"} “${input.title}”${input.notify && input.status === "published" ? " · students notified" : ""}` });
  refresh("/admin/announcements", "/app");
  return ok(input.status === "published" ? "Published" : input.status === "scheduled" ? "Scheduled" : "Draft saved", id);
}

export async function archiveAnnouncementsAction(ids: string[]): Promise<Result> {
  const me = await requireStaff();
  for (const id of ids) await C.deleteAnnouncement(id);
  await audit({ actorId: me.id, action: "archive", entity: "Announcement", entityId: ids.length === 1 ? ids[0]! : null, summary: `Archived ${ids.length} announcement(s)` });
  refresh("/admin/announcements", "/app");
  return ok("Moved to archive");
}

export async function saveApplicationAction(input: Omit<Application, "id" | "clicks" | "startsAt" | "endsAt"> & { id?: string; startsAt: string; endsAt: string | null }): Promise<Result> {
  const me = await requireStaff();
  if (!input.title.trim()) return { ok: false, error: "Title is required." };
  if (input.endsAt && new Date(input.endsAt) < new Date(input.startsAt)) return { ok: false, error: "The end date is before the start date." };
  const id = await C.saveApplication({ ...input, startsAt: new Date(input.startsAt), endsAt: input.endsAt ? new Date(input.endsAt) : null });
  await audit({ actorId: me.id, action: input.id ? "update" : "create", entity: "Application", entityId: id, summary: `${input.id ? "Edited" : "Created"} “${input.title}”${input.extended ? " (extended)" : ""}` });
  refresh("/admin/applications", "/app");
  return ok("Saved", id);
}

export async function duplicateApplicationAction(id: string): Promise<Result> {
  const me = await requireStaff();
  const copy = await C.duplicateApplication(id);
  await audit({ actorId: me.id, action: "duplicate", entity: "Application", entityId: copy, summary: "Duplicated an application" });
  refresh("/admin/applications");
  return ok("Duplicated as a draft", copy ?? undefined);
}

export async function deleteApplicationsAction(ids: string[]): Promise<Result> {
  const me = await requireStaff();
  for (const id of ids) await C.deleteApplication(id);
  await audit({ actorId: me.id, action: "delete", entity: "Application", entityId: null, summary: `Deleted ${ids.length} application(s)` });
  refresh("/admin/applications", "/app");
  return ok("Deleted");
}

export async function setApplicationsPublishedAction(ids: string[], published: boolean): Promise<Result> {
  const me = await requireStaff();
  for (const a of await C.listApplications()) if (ids.includes(a.id)) await C.saveApplication({ ...a, published });
  await audit({ actorId: me.id, action: published ? "publish" : "unpublish", entity: "Application", entityId: null, summary: `${published ? "Published" : "Unpublished"} ${ids.length} application(s)` });
  refresh("/admin/applications", "/app");
  return ok(published ? "Published" : "Unpublished");
}

export async function saveEbookAction(input: Omit<Ebook, "id" | "opens" | "downloads" | "updatedAt" | "slug"> & { id?: string; replacedFile?: boolean }): Promise<Result> {
  const me = await requireStaff();
  if (!input.title.trim()) return { ok: false, error: "Title is required." };
  if (!(await validThumb(input.thumbnail))) return { ok: false, error: "Pick a cover from the image library." };
  const id = await C.saveEbook(input);
  await audit({ actorId: me.id, action: input.id ? "update" : "create", entity: "Ebook", entityId: id, summary: `${input.id ? "Edited" : "Added"} “${input.title}”${input.replacedFile ? " · new file version" : ""}` });
  refresh("/admin/ebooks", "/app");
  return ok("Saved", id);
}

const YT_ID = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/;

/** Thumbnails come only from the image library or YouTube (next/image allows just those hosts). */
async function validThumb(t: string | null) {
  if (t === null) return true;
  if (/^https:\/\/i\.ytimg\.com\/vi\/[\w-]{11}\/hqdefault\.jpg$/.test(t)) return true;
  return (await C.getImageLibrary()).some((x) => x.file === t);
}

export async function saveVideoAction(input: Omit<Video, "id" | "plays" | "publishedAt" | "youtubeId"> & { id?: string; url: string }): Promise<Result> {
  const me = await requireStaff();
  const { url, ...rest } = input;
  const youtubeId = url.trim() ? (url.match(YT_ID)?.[1] ?? (/^[\w-]{11}$/.test(url.trim()) ? url.trim() : null)) : null;
  if (url.trim() && !youtubeId) return { ok: false, error: "That doesn’t look like a YouTube link." };
  if (!rest.title.trim()) return { ok: false, error: "Title is required." };
  // "youtube" = use YouTube's own thumbnail (what the real YouTube API import fills in).
  const thumbnail = rest.thumbnail === "youtube" ? (youtubeId ? C.youTubeThumb(youtubeId) : null) : rest.thumbnail;
  if (!(await validThumb(thumbnail))) return { ok: false, error: "Pick a thumbnail from the image library." };
  const id = await C.saveVideo({ ...rest, youtubeId, thumbnail });
  await audit({ actorId: me.id, action: input.id ? "update" : "create", entity: "Video", entityId: id, summary: `${input.id ? "Edited" : "Added"} video “${rest.title}”` });
  refresh("/admin/videos", "/app");
  return ok("Saved", id);
}

export async function deleteVideoAction(id: string): Promise<Result> {
  const me = await requireStaff();
  await C.deleteVideo(id);
  await audit({ actorId: me.id, action: "delete", entity: "Video", entityId: id, summary: "Deleted a video" });
  refresh("/admin/videos", "/app");
  return ok("Deleted");
}

export async function savePlaylistAction(input: Omit<Playlist, "id"> & { id?: string }): Promise<Result> {
  const me = await requireStaff();
  if (!input.title.trim()) return { ok: false, error: "Title is required." };
  const id = await C.savePlaylist(input);
  await audit({ actorId: me.id, action: input.id ? "update" : "create", entity: "Playlist", entityId: id, summary: `Saved playlist “${input.title}” (${input.videoIds.length} videos)` });
  refresh("/admin/videos", "/app");
  return ok("Playlist saved", id);
}

export async function resyncVideosAction(): Promise<Result> {
  await requireStaff();
  const broken = await C.resyncVideos();
  return ok(`Re-sync done (demo): ${broken} video${broken === 1 ? "" : "s"} unavailable on YouTube`);
}

export async function saveWebinarAction(input: Omit<Webinar, "id" | "startsAt"> & { id?: string; startsAt: string }): Promise<Result> {
  const me = await requireStaff();
  if (!input.title.trim()) return { ok: false, error: "Title is required." };
  if (!(await validThumb(input.thumbnail))) return { ok: false, error: "Pick a thumbnail from the image library." };
  const id = await C.saveWebinar({ ...input, startsAt: new Date(input.startsAt) });
  await audit({ actorId: me.id, action: input.id ? "update" : "create", entity: "Webinar", entityId: id, summary: `${input.id ? "Edited" : "Scheduled"} webinar “${input.title}”` });
  refresh("/admin/webinars", "/app");
  return ok("Saved", id);
}

// ---------- site & settings (A17, A18) ----------

export async function saveSiteAction(site: SiteContent, what: string): Promise<Result> {
  const me = await requireStaff();
  await A.saveSite(site, me.id, what);
  refresh("/", "/admin/site");
  return ok("Saved. The public site is updated.");
}

export async function saveEmailTemplateAction(t: EmailTemplate): Promise<Result> {
  const me = await requireStaff("super_admin");
  await A.saveEmailTemplate(t, me.id);
  refresh("/admin/site/emails");
  return ok("Template saved");
}

export async function sendTestEmailAction(key: string): Promise<Result> {
  const me = await requireStaff();
  return ok(`Test email “${key}” sent to ${me.email} (demo)`);
}

export async function saveSettingsAction(s: Settings): Promise<Result> {
  const me = await requireStaff("super_admin");
  await A.saveSettings(s, me.id);
  refresh("/");
  return ok("Settings saved");
}
