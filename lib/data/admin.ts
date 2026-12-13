import "server-only";

import type { Feature, Grant, PlanSlug } from "@/lib/access/features";
import { previousKey, type CutoffRow, type MarksRankRow, type Preview, type SeatRow as ImportSeatRow } from "@/lib/import/validate";
import { mockDb } from "@/lib/mock/store";
import { YEARS } from "@/lib/mock/seed-academic";
import { clearSummaryCache } from "./predictor";
import { live, now } from "./runtime";
import { activeSubscription, notify } from "./student";
import type {
  AuditEntry,
  College,
  ContactMessage,
  Counselling,
  Course,
  Cutoff,
  EmailTemplate,
  ImportBatch,
  ImportKind,
  PlanInfo,
  PredictorSettings,
  Role,
  SeatRow,
  Settings,
  SiteContent,
  Subscription,
  User,
} from "./types";

const DAY = 86400000;

// ---------- audit ----------

export function writeAudit(e: Omit<AuditEntry, "id" | "at">) {
  const db = mockDb();
  db.audit.unshift({ ...e, id: `au-${++db.seq}`, at: now() });
}

export async function getAudit(filter: { entity?: string; entityId?: string; actorId?: string } = {}): Promise<AuditEntry[]> {
  await live();
  return structuredClone(
    mockDb().audit.filter((a) => (!filter.entity || a.entity === filter.entity) && (!filter.entityId || a.entityId === filter.entityId) && (!filter.actorId || a.actorId === filter.actorId)),
  );
}

export async function getUsersById(): Promise<Record<string, Pick<User, "id" | "name" | "email">>> {
  await live();
  return Object.fromEntries(mockDb().users.map((u) => [u.id, { id: u.id, name: u.name, email: u.email }]));
}

// ---------- dashboard ----------

export async function getDashboard() {
  await live();
  const db = mockDb();
  const t = now().getTime();
  const students = db.users.filter((u) => u.role === "student");
  const paid = students.map((u) => activeSubscription(u.id)).filter((s): s is Subscription => !!s);
  const health = db.counsellings.flatMap((c) =>
    (["MBBS", "BDS"] as Course[]).map((course) => {
      const rows = db.cutoffs.filter((x) => x.counselling === c.code && x.course === course);
      return {
        counselling: c.code,
        short: c.short,
        course,
        years: YEARS.map((y) => ({ year: y, rounds: new Set(rows.filter((r) => r.year === y).map((r) => r.round)).size })),
        updated: db.imports.filter((i) => i.counselling === c.code && i.status === "published").sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0]?.createdAt ?? null,
      };
    }),
  );
  return structuredClone({
    totals: {
      students: students.length,
      newThisWeek: students.filter((u) => t - u.joinedAt.getTime() <= 7 * DAY).length,
      predictor: paid.filter((s) => s.plan === "predictor").length,
      companion: paid.filter((s) => s.plan === "companion").length,
      expiring: paid.filter((s) => s.endsAt && s.endsAt.getTime() - t <= 7 * DAY).length,
      requests: db.upgradeRequests.filter((r) => r.status === "pending").length,
      messages: db.contactMessages.filter((m) => !m.handled).length,
    },
    requests: db.upgradeRequests.filter((r) => r.status === "pending").map((r) => ({ ...r, user: db.users.find((u) => u.id === r.userId)! })),
    messages: db.contactMessages,
    health,
    attention: {
      staleOpen: db.applications.filter((a) => a.published && a.endsAt && a.endsAt.getTime() < t && a.extended),
      broken: db.videos.filter((v) => v.status === "unavailable"),
      oldDrafts: db.announcements.filter((a) => a.status === "draft"),
      needsRecording: db.webinars.filter((w) => w.startsAt.getTime() + w.durationMin * 60000 < t && !w.hasRecording),
    },
    usage: {
      predictions: db.predictions.length + 1240,
      topColleges: db.colleges.slice(0, 5).map((c, i) => ({ name: c.name, views: 900 - i * 130 })),
      topAnnouncements: [...db.announcements].sort((a, b) => b.clicks - a.clicks).slice(0, 5).map((a) => ({ title: a.title, clicks: a.clicks })),
      ebookOpens: db.ebooks.reduce((a, e) => a + e.opens, 0),
      videoPlays: db.videos.reduce((a, v) => a + v.plays, 0),
    },
  });
}

// ---------- students ----------

export type StudentListRow = { id: string; name: string; email: string; plan: PlanSlug; expiresAt: Date | null; state: string | null; category: string | null; rank: number | null; lastActiveAt: Date; joinedAt: Date; method: string; blocked: boolean };

export async function listStudents(): Promise<StudentListRow[]> {
  await live();
  const db = mockDb();
  return db.users
    .filter((u) => u.role === "student")
    .map((u) => {
      const sub = activeSubscription(u.id);
      const p = db.profiles.find((x) => x.userId === u.id);
      return { id: u.id, name: u.name, email: u.email, plan: sub?.plan ?? "free", expiresAt: sub?.endsAt ?? null, state: p?.domicile ?? null, category: p?.category ?? null, rank: p?.rank ?? null, lastActiveAt: u.lastActiveAt, joinedAt: u.joinedAt, method: u.method, blocked: u.blocked };
    });
}

export async function getStudentDetail(id: string) {
  await live();
  const db = mockDb();
  const user = db.users.find((u) => u.id === id && u.role === "student");
  if (!user) return null;
  return structuredClone({
    user,
    profile: db.profiles.find((p) => p.userId === id) ?? null,
    current: activeSubscription(id),
    history: db.subscriptions.filter((s) => s.userId === id).sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime()),
    predictions: db.predictions.filter((p) => p.userId === id).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    shortlist: db.shortlist.filter((s) => s.userId === id).sort((a, b) => a.order - b.order).map((s) => ({ ...s, college: db.colleges.find((c) => c.id === s.collegeId)?.name ?? s.collegeId })),
    requests: db.upgradeRequests.filter((r) => r.userId === id),
  });
}

export async function assignPlan(userIds: string[], plan: PlanSlug, startsAt: Date, endsAt: Date | null, note: string, actorId: string, sendEmail: boolean) {
  await live();
  const db = mockDb();
  for (const userId of userIds) {
    for (const s of db.subscriptions) if (s.userId === userId && !s.revokedAt && (!s.endsAt || s.endsAt > now())) s.revokedAt = now();
    if (plan !== "free") db.subscriptions.push({ id: `sub-${++db.seq}`, userId, plan, startsAt, endsAt, assignedBy: actorId, note, revokedAt: null, revokeReason: null });
    for (const r of db.upgradeRequests) if (r.userId === userId && r.status === "pending") Object.assign(r, { status: "assigned", handledNote: `Assigned ${plan}` });
    notify(userId, { kind: "plan", text: plan === "free" ? "You are on the Free plan" : `Your ${plan[0]!.toUpperCase() + plan.slice(1)} plan is active${sendEmail ? " (email sent)" : ""}`, href: "/app/plan" });
    writeAudit({ actorId, action: "assign_plan", entity: "Subscription", entityId: userId, summary: `Assigned ${plan} to ${db.users.find((u) => u.id === userId)?.name}${note ? ` (${note})` : ""}` });
  }
}

export async function extendPlan(userId: string, days: number, actorId: string) {
  await live();
  const s = activeSubscription(userId);
  if (!s) return;
  s.endsAt = new Date((s.endsAt ?? now()).getTime() + days * DAY);
  writeAudit({ actorId, action: "extend_plan", entity: "Subscription", entityId: userId, summary: `Extended by ${days} days` });
}

export async function revokePlan(userId: string, reason: string, actorId: string) {
  await live();
  const s = activeSubscription(userId);
  if (!s) return;
  Object.assign(s, { revokedAt: now(), revokeReason: reason });
  notify(userId, { kind: "plan", text: "Your plan was revoked. You are on the Free plan.", href: "/app/plan" });
  writeAudit({ actorId, action: "revoke_plan", entity: "Subscription", entityId: userId, summary: `Revoked: ${reason}` });
}

export async function setBlocked(userIds: string[], blocked: boolean, actorId: string) {
  await live();
  for (const u of mockDb().users) if (userIds.includes(u.id)) {
    u.blocked = blocked;
    writeAudit({ actorId, action: blocked ? "block" : "unblock", entity: "User", entityId: u.id, summary: `${blocked ? "Blocked" : "Unblocked"} ${u.name}` });
  }
}

export async function dismissRequest(id: string, reason: string, actorId: string) {
  await live();
  const r = mockDb().upgradeRequests.find((x) => x.id === id);
  if (r) Object.assign(r, { status: "dismissed", handledNote: reason });
  writeAudit({ actorId, action: "dismiss_request", entity: "UpgradeRequest", entityId: id, summary: `Dismissed: ${reason}` });
}

export async function findUsersByEmail(emails: string[]) {
  await live();
  const db = mockDb();
  return emails.map((e) => ({ email: e, user: db.users.find((u) => u.email === e.toLowerCase() && u.role === "student") ?? null }));
}

// ---------- staff ----------

export async function listStaff(): Promise<User[]> {
  await live();
  return structuredClone(mockDb().users.filter((u) => u.role !== "student"));
}

export async function inviteStaff(email: string, role: Role, actorId: string) {
  await live();
  const db = mockDb();
  const e = email.trim().toLowerCase();
  let u = db.users.find((x) => x.email === e);
  if (u) u.role = role;
  else {
    u = { id: `u-${++db.seq}`, email: e, name: e.split("@")[0]!, role, method: "email", phone: null, blocked: false, joinedAt: now(), lastActiveAt: now() };
    db.users.push(u);
  }
  writeAudit({ actorId, action: "invite_staff", entity: "User", entityId: u.id, summary: `Invited ${e} as ${role}` });
}

/** Keeps at least one active super admin; a super admin can't demote or deactivate themselves. */
export async function updateStaff(userId: string, patch: { role?: Role; blocked?: boolean }, actorId: string): Promise<string | null> {
  await live();
  const db = mockDb();
  if (userId === actorId) return "You can't change your own role or deactivate yourself.";
  const u = db.users.find((x) => x.id === userId);
  if (!u) return "Not found";
  const supers = db.users.filter((x) => x.role === "super_admin" && !x.blocked && x.id !== userId);
  if (u.role === "super_admin" && (patch.role !== undefined && patch.role !== "super_admin" || patch.blocked) && supers.length === 0) return "There must always be at least one super admin.";
  Object.assign(u, patch);
  writeAudit({ actorId, action: "update_staff", entity: "User", entityId: u.id, summary: `${u.name}: ${JSON.stringify(patch)}` });
  return null;
}

// ---------- plans & access ----------

export async function getPlans(): Promise<PlanInfo[]> {
  await live();
  return structuredClone(mockDb().plans);
}

export async function getGrants(): Promise<Record<PlanSlug, Record<Feature, Grant>>> {
  await live();
  return structuredClone(mockDb().grants);
}

export async function savePlansAndGrants(plans: PlanInfo[], grants: Record<PlanSlug, Record<Feature, Grant>>, actorId: string) {
  await live();
  const db = mockDb();
  db.plans = plans;
  db.grants = grants;
  writeAudit({ actorId, action: "update", entity: "Plans", entityId: null, summary: "Updated plans and feature access" });
}

// ---------- colleges & counsellings ----------

export async function saveCollege(c: College, actorId: string) {
  await live();
  const db = mockDb();
  const i = db.colleges.findIndex((x) => x.id === c.id);
  c.updatedAt = now();
  if (i >= 0) db.colleges[i] = { ...db.colleges[i], ...c };
  else db.colleges.push(c);
  clearSummaryCache();
  writeAudit({ actorId, action: i >= 0 ? "update" : "create", entity: "College", entityId: c.id, summary: `${i >= 0 ? "Edited" : "Created"} ${c.name}` });
}

export async function setCollegesPublished(ids: string[], published: boolean, actorId: string) {
  await live();
  for (const c of mockDb().colleges) if (ids.includes(c.id)) c.published = published;
  writeAudit({ actorId, action: published ? "publish" : "unpublish", entity: "College", entityId: null, summary: `${published ? "Published" : "Unpublished"} ${ids.length} colleges` });
}

export async function saveCounselling(c: Counselling, actorId: string) {
  await live();
  const db = mockDb();
  const i = db.counsellings.findIndex((x) => x.code === c.code);
  if (i >= 0) db.counsellings[i] = c;
  else db.counsellings.push(c);
  writeAudit({ actorId, action: i >= 0 ? "update" : "create", entity: "Counselling", entityId: c.code, summary: `${i >= 0 ? "Edited" : "Created"} ${c.name}` });
}

// ---------- data browse ----------

export type CutoffBrowseFilters = { counselling?: string; year?: number; round?: string; course?: Course; seatType?: string; category?: string; pwd?: boolean; collegeId?: string };

export async function browseCutoffs(f: CutoffBrowseFilters, limit = 200): Promise<{ rows: (Cutoff & { college: string })[]; total: number }> {
  await live();
  const db = mockDb();
  const names = new Map(db.colleges.map((c) => [c.id, c.name]));
  const all = db.cutoffs.filter(
    (c) =>
      (!f.counselling || c.counselling === f.counselling) &&
      (!f.year || c.year === f.year) &&
      (!f.round || c.round === f.round) &&
      (!f.course || c.course === f.course) &&
      (!f.seatType || c.seatType === f.seatType) &&
      (!f.category || c.category === f.category) &&
      (f.pwd == null || c.pwd === f.pwd) &&
      (!f.collegeId || c.collegeId === f.collegeId),
  );
  return structuredClone({ rows: all.slice(0, limit).map((c) => ({ ...c, college: names.get(c.collegeId) ?? c.collegeId })), total: all.length });
}

export async function updateCutoff(id: string, closing: number, opening: number | null, actorId: string) {
  await live();
  const c = mockDb().cutoffs.find((x) => x.id === id);
  if (!c) return;
  const before = c.closing;
  Object.assign(c, { closing, opening });
  clearSummaryCache();
  writeAudit({ actorId, action: "update", entity: "Cutoff", entityId: id, summary: `Closing rank ${before} → ${closing}` });
}

export async function deleteCutoffs(ids: string[], actorId: string) {
  await live();
  const db = mockDb();
  db.cutoffs = db.cutoffs.filter((c) => !ids.includes(c.id));
  clearSummaryCache();
  writeAudit({ actorId, action: "delete", entity: "Cutoff", entityId: null, summary: `Deleted ${ids.length} cutoff rows` });
}

export async function browseSeats(f: { counselling?: string; course?: Course; seatType?: string; collegeId?: string }, limit = 200): Promise<{ rows: (SeatRow & { college: string })[]; total: number }> {
  await live();
  const db = mockDb();
  const names = new Map(db.colleges.map((c) => [c.id, c.name]));
  const all = db.seats.filter((s) => (!f.counselling || s.counselling === f.counselling) && (!f.course || s.course === f.course) && (!f.seatType || s.seatType === f.seatType) && (!f.collegeId || s.collegeId === f.collegeId));
  return structuredClone({ rows: all.slice(0, limit).map((s) => ({ ...s, college: names.get(s.collegeId) ?? s.collegeId })), total: all.length });
}

export async function updateMarksRank(year: number, patch: { useInPredictor?: boolean; totalCandidates?: number; point?: { score: number; rank: number } }, actorId: string) {
  await live();
  const t = mockDb().marksRank.find((m) => m.year === year);
  if (!t) return;
  if (patch.useInPredictor != null) t.useInPredictor = patch.useInPredictor;
  if (patch.totalCandidates) t.totalCandidates = patch.totalCandidates;
  if (patch.point) {
    const p = t.points.find((x) => x.score === patch.point!.score);
    if (p) p.rank = patch.point.rank;
  }
  writeAudit({ actorId, action: "update", entity: "MarksRank", entityId: String(year), summary: `Edited ${year} marks vs rank` });
}

export async function savePredictorSettings(s: PredictorSettings, actorId: string) {
  await live();
  mockDb().predictorSettings = s;
  clearSummaryCache();
  writeAudit({ actorId, action: "update", entity: "PredictorSettings", entityId: "1", summary: `Weights ${JSON.stringify(s.yearWeights)} · Good ${s.goodPct}% · May ${s.mayPct}%` });
}

// ---------- imports ----------

export async function listImports(): Promise<ImportBatch[]> {
  await live();
  return structuredClone(mockDb().imports.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
}

export async function getImport(id: string): Promise<ImportBatch | null> {
  await live();
  return structuredClone(mockDb().imports.find((i) => i.id === id) ?? null);
}

/** Reference data the validator needs for one counselling (A10). */
export async function getImportRef(counselling: string) {
  await live();
  const db = mockDb();
  const c = db.counsellings.find((x) => x.code === counselling);
  return {
    collegeCodes: new Map(db.colleges.filter((col) => col.codes[counselling]).map((col) => [col.codes[counselling]!.toUpperCase(), col.id])),
    seatTypes: c?.seatTypes.map((s) => s.code) ?? [],
    categories: c?.categories.map((x) => x.code) ?? [],
  };
}

export async function lastYearClosing(counselling: string, year: number, round: string, course: Course) {
  await live();
  const m = new Map<string, number>();
  for (const c of mockDb().cutoffs)
    if (c.counselling === counselling && c.year === year - 1 && c.round === round && c.course === course) m.set(previousKey(c.collegeId, c.seatType, c.category, c.pwd), c.closing);
  return m;
}

export async function createImportPreview(b: { kind: ImportKind; counselling: string | null; year: number; round: string | null; course: Course | null; source: string; report: Preview<unknown> }, actorId: string) {
  await live();
  const db = mockDb();
  const id = `imp-${++db.seq}`;
  const r = b.report;
  db.imports.unshift({ ...b, id, rows: r.total, valid: r.valid.length, warnings: r.warnings.length, errors: r.errors.length, unmatched: r.unmatchedRows.length, uploadedBy: actorId, createdAt: now(), status: "preview" });
  return id;
}

/** Match an unmatched college code to a college: saves the code on the college, moves its rows to valid. */
export async function matchImportCollege(importId: string, code: string, collegeId: string, actorId: string) {
  await live();
  const db = mockDb();
  const b = db.imports.find((i) => i.id === importId);
  const col = db.colleges.find((c) => c.id === collegeId);
  if (!b || !col || !b.counselling) return;
  col.codes[b.counselling] = code;
  const r = b.report as Preview<CutoffRow | ImportSeatRow>;
  const moving = r.unmatchedRows.filter((x) => x.collegeCode.toUpperCase() === code.toUpperCase());
  r.unmatchedRows = r.unmatchedRows.filter((x) => x.collegeCode.toUpperCase() !== code.toUpperCase());
  r.unmatched = r.unmatched.filter((u) => u.code.toUpperCase() !== code.toUpperCase());
  r.valid.push(...moving.map((x) => ({ ...x, collegeId })));
  Object.assign(b, { valid: r.valid.length, unmatched: r.unmatchedRows.length });
  writeAudit({ actorId, action: "match_college", entity: "ImportBatch", entityId: importId, summary: `Matched ${code} → ${col.name}` });
}

/** Replace the scope's rows with the batch, keeping a snapshot for rollback. */
export async function publishImport(id: string, actorId: string): Promise<string | null> {
  await live();
  const db = mockDb();
  const b = db.imports.find((i) => i.id === id);
  if (!b || b.status !== "preview") return "Nothing to publish.";
  const r = b.report as Preview<CutoffRow | ImportSeatRow | MarksRankRow>;
  if (r.errors.length) return "Fix the errors before publishing.";
  const rows = [...r.valid, ...r.warnings.map((w) => w.data)];
  if (b.kind === "cutoff") {
    const inScope = (c: Cutoff) => c.counselling === b.counselling && c.year === b.year && c.round === b.round && c.course === b.course;
    db.importSnapshots.set(id, { cutoffs: db.cutoffs.filter(inScope) });
    db.cutoffs = db.cutoffs.filter((c) => !inScope(c));
    for (const x of rows as CutoffRow[])
      db.cutoffs.push({ id: `cut-${++db.seq}`, counselling: b.counselling!, year: b.year, round: b.round!, course: b.course!, collegeId: x.collegeId!, seatType: x.seatType, category: x.category, pwd: x.pwd, opening: x.openingRank, closing: x.closingRank, batchId: id });
  } else if (b.kind === "seat_matrix") {
    const inScope = (s: SeatRow) => s.counselling === b.counselling && s.year === b.year && s.course === b.course;
    db.importSnapshots.set(id, { seats: db.seats.filter(inScope) });
    db.seats = db.seats.filter((s) => !inScope(s));
    for (const x of rows as ImportSeatRow[])
      db.seats.push({ id: `seat-${++db.seq}`, counselling: b.counselling!, year: b.year, course: b.course!, collegeId: x.collegeId!, seatType: x.seatType, category: x.category, pwd: x.pwd, seats: x.seats, batchId: id });
  } else {
    const t = db.marksRank.find((m) => m.year === b.year);
    db.importSnapshots.set(id, { marks: structuredClone(t ?? null) });
    const points = (rows as MarksRankRow[]).map((x) => ({ score: x.score, rank: x.rank }));
    if (t) t.points = points;
    else db.marksRank.push({ year: b.year, totalCandidates: 0, useInPredictor: false, qualifying: [], points });
  }
  b.status = "published";
  clearSummaryCache();
  writeAudit({ actorId, action: "publish", entity: "ImportBatch", entityId: id, summary: `Published ${b.kind} ${b.counselling ?? ""} ${b.year} ${b.round ?? ""} (${rows.length} rows)` });
  return null;
}

export async function rollbackImport(id: string, actorId: string) {
  await live();
  const db = mockDb();
  const b = db.imports.find((i) => i.id === id);
  const snap = db.importSnapshots.get(id);
  if (!b || b.status !== "published") return;
  if (b.kind === "cutoff") db.cutoffs = [...db.cutoffs.filter((c) => c.batchId !== id), ...((snap?.cutoffs as Cutoff[]) ?? [])];
  else if (b.kind === "seat_matrix") db.seats = [...db.seats.filter((s) => s.batchId !== id), ...((snap?.seats as SeatRow[]) ?? [])];
  else if (snap?.marks) db.marksRank = db.marksRank.map((m) => (m.year === b.year ? (snap.marks as typeof m) : m));
  b.status = "rolled_back";
  clearSummaryCache();
  writeAudit({ actorId, action: "rollback", entity: "ImportBatch", entityId: id, summary: `Rolled back ${b.kind} ${b.counselling ?? ""} ${b.year}` });
}

export async function discardImport(id: string, actorId: string) {
  await live();
  const b = mockDb().imports.find((i) => i.id === id);
  if (b && b.status === "preview") b.status = "discarded";
  writeAudit({ actorId, action: "discard", entity: "ImportBatch", entityId: id, summary: "Discarded import preview" });
}

export async function scopeRowCount(kind: ImportKind, counselling: string | null, year: number, round: string | null, course: Course | null) {
  await live();
  const db = mockDb();
  if (kind === "cutoff") return db.cutoffs.filter((c) => c.counselling === counselling && c.year === year && c.round === round && c.course === course).length;
  if (kind === "seat_matrix") return db.seats.filter((s) => s.counselling === counselling && s.year === year && s.course === course).length;
  return db.marksRank.find((m) => m.year === year)?.points.length ?? 0;
}

// ---------- messages, site, settings ----------

export async function setMessageHandled(id: string, handled: boolean) {
  await live();
  const m = mockDb().contactMessages.find((x) => x.id === id);
  if (m) m.handled = handled;
}

export async function addContactMessage(m: Omit<ContactMessage, "id" | "createdAt" | "handled">) {
  await live();
  const db = mockDb();
  db.contactMessages.unshift({ ...m, id: `msg-${++db.seq}`, createdAt: now(), handled: false });
}

export async function getSite(): Promise<SiteContent> {
  await live();
  return structuredClone(mockDb().site);
}

export async function saveSite(site: SiteContent, actorId: string, what: string) {
  await live();
  mockDb().site = site;
  writeAudit({ actorId, action: "update", entity: "SiteContent", entityId: null, summary: `Edited ${what}` });
}

export async function getSettings(): Promise<Settings> {
  await live();
  return structuredClone(mockDb().settings);
}

export async function saveSettings(s: Settings, actorId: string) {
  await live();
  mockDb().settings = s;
  writeAudit({ actorId, action: "update", entity: "Settings", entityId: null, summary: "Edited site settings" });
}

export async function getEmailTemplates(): Promise<EmailTemplate[]> {
  await live();
  return structuredClone(mockDb().emailTemplates);
}

export async function saveEmailTemplate(t: EmailTemplate, actorId: string) {
  await live();
  const db = mockDb();
  db.emailTemplates = db.emailTemplates.map((x) => (x.key === t.key ? t : x));
  writeAudit({ actorId, action: "update", entity: "EmailTemplate", entityId: t.key, summary: `Edited “${t.name}” email` });
}
