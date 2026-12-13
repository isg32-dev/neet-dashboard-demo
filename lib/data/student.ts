import "server-only";

import type { PlanSlug } from "@/lib/access/features";
import { mockDb } from "@/lib/mock/store";
import { live, now } from "./runtime";
import type { CollegeInputs, Notification, Prediction, Profile, RankInputs, ShortlistItem, Subscription, UpgradeRequest, User } from "./types";

const DAY = 86400000;

// ---------- profile ----------

export async function getProfile(userId: string): Promise<Profile | null> {
  await live();
  return structuredClone(mockDb().profiles.find((p) => p.userId === userId) ?? null);
}

export async function getUser(userId: string): Promise<User | null> {
  await live();
  return structuredClone(mockDb().users.find((u) => u.id === userId) ?? null);
}

export async function updateProfile(userId: string, patch: Partial<Omit<Profile, "userId">>) {
  await live();
  const p = mockDb().profiles.find((x) => x.userId === userId);
  if (!p) throw new Error("No profile");
  Object.assign(p, patch);
}

export async function updateUser(userId: string, patch: Partial<Pick<User, "name" | "phone">>) {
  await live();
  const u = mockDb().users.find((x) => x.id === userId);
  if (u) Object.assign(u, patch);
}

export async function deleteAccount(userId: string) {
  await live();
  const db = mockDb();
  const u = db.users.find((x) => x.id === userId);
  if (u) u.blocked = true; // real: soft delete, purge personal data within 30 days
}

// ---------- plan ----------

/** The active subscription (not revoked, started, not ended), or null = Free. */
export function activeSubscription(userId: string): Subscription | null {
  const t = now().getTime();
  return (
    mockDb()
      .subscriptions.filter((s) => s.userId === userId && !s.revokedAt && s.startsAt.getTime() <= t && (!s.endsAt || s.endsAt.getTime() > t))
      .sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime())[0] ?? null
  );
}

export async function getPlanHistory(userId: string): Promise<Subscription[]> {
  await live();
  return structuredClone(mockDb().subscriptions.filter((s) => s.userId === userId).sort((a, b) => b.startsAt.getTime() - a.startsAt.getTime()));
}

export async function getMyUpgradeRequest(userId: string): Promise<UpgradeRequest | null> {
  await live();
  return structuredClone(mockDb().upgradeRequests.find((r) => r.userId === userId && r.status === "pending") ?? null);
}

export async function createUpgradeRequest(userId: string, plan: PlanSlug, contact: "email" | "phone", message: string) {
  await live();
  const db = mockDb();
  for (const r of db.upgradeRequests) if (r.userId === userId && r.status === "pending") r.status = "cancelled";
  db.upgradeRequests.unshift({ id: `req-${++db.seq}`, userId, plan, contact, message, createdAt: now(), status: "pending", handledNote: null });
}

export async function cancelUpgradeRequest(userId: string) {
  await live();
  for (const r of mockDb().upgradeRequests) if (r.userId === userId && r.status === "pending") r.status = "cancelled";
}

/** Demo switcher only: give the current persona a plan instantly. */
export async function setPlanForDemo(userId: string, plan: PlanSlug) {
  await live();
  const db = mockDb();
  for (const s of db.subscriptions) if (s.userId === userId && !s.revokedAt) s.revokedAt = now();
  if (plan !== "free")
    db.subscriptions.push({ id: `sub-${++db.seq}`, userId, plan, startsAt: now(), endsAt: new Date(now().getTime() + 160 * DAY), assignedBy: null, note: "Demo switcher", revokedAt: null, revokeReason: null });
}

// ---------- predictions ----------

export async function getPredictions(userId: string): Promise<Prediction[]> {
  await live();
  return structuredClone(mockDb().predictions.filter((p) => p.userId === userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
}

export async function getLatest<K extends Prediction["kind"]>(userId: string, kind: K): Promise<Extract<Prediction, { kind: K }> | null> {
  return ((await getPredictions(userId)).find((p) => p.kind === kind) as Extract<Prediction, { kind: K }>) ?? null;
}

export async function saveRankPrediction(userId: string, inputs: RankInputs, summary: { low: number; high: number; expected: number; percentile: number | null }) {
  await live();
  const db = mockDb();
  db.predictions.push({ id: `pr-${++db.seq}`, userId, kind: "rank", createdAt: now(), inputs, summary });
  const p = db.profiles.find((x) => x.userId === userId);
  if (p && p.rankKind !== "official") Object.assign(p, { score: inputs.score, rank: summary.expected, rankKind: "estimated" });
}

export async function saveCollegePrediction(userId: string, inputs: CollegeInputs, summary: { good: number; may: number; tough: number }) {
  await live();
  const db = mockDb();
  db.predictions.push({ id: `pr-${++db.seq}`, userId, kind: "college", createdAt: now(), inputs, summary });
}

export async function deletePrediction(userId: string, id: string) {
  await live();
  const db = mockDb();
  db.predictions = db.predictions.filter((p) => !(p.id === id && p.userId === userId));
}

// ---------- shortlist & compare ----------

export async function getShortlist(userId: string): Promise<ShortlistItem[]> {
  await live();
  return structuredClone(mockDb().shortlist.filter((s) => s.userId === userId).sort((a, b) => a.order - b.order));
}

export async function toggleShortlist(userId: string, collegeId: string): Promise<boolean> {
  await live();
  const db = mockDb();
  const has = db.shortlist.some((s) => s.userId === userId && s.collegeId === collegeId);
  if (has) db.shortlist = db.shortlist.filter((s) => !(s.userId === userId && s.collegeId === collegeId));
  else {
    const max = Math.max(0, ...db.shortlist.filter((s) => s.userId === userId).map((s) => s.order));
    db.shortlist.push({ userId, collegeId, order: max + 1, note: "", addedAt: now() });
  }
  return !has;
}

export async function reorderShortlist(userId: string, collegeIds: string[]) {
  await live();
  for (const s of mockDb().shortlist) if (s.userId === userId) s.order = collegeIds.indexOf(s.collegeId) + 1 || 999;
}

export async function setShortlistNote(userId: string, collegeId: string, note: string) {
  await live();
  const s = mockDb().shortlist.find((x) => x.userId === userId && x.collegeId === collegeId);
  if (s) s.note = note.slice(0, 300);
}

export async function getCompare(userId: string): Promise<string[]> {
  await live();
  return [...(mockDb().compare.get(userId) ?? [])];
}

/** Returns false when the tray is full (max 4). */
export async function toggleCompare(userId: string, collegeId: string): Promise<boolean> {
  await live();
  const db = mockDb();
  const cur = db.compare.get(userId) ?? [];
  if (cur.includes(collegeId)) db.compare.set(userId, cur.filter((x) => x !== collegeId));
  else if (cur.length >= 4) return false;
  else db.compare.set(userId, [...cur, collegeId]);
  return true;
}

export async function setCompare(userId: string, ids: string[]) {
  await live();
  mockDb().compare.set(userId, ids.slice(0, 4));
}

// ---------- notifications ----------

export async function getNotifications(userId: string): Promise<Notification[]> {
  await live();
  return structuredClone(mockDb().notifications.filter((n) => n.userId === userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
}

export async function markNotificationsRead(userId: string, id?: string) {
  await live();
  for (const n of mockDb().notifications) if (n.userId === userId && !n.readAt && (!id || n.id === id)) n.readAt = now();
}

export function notify(userId: string, n: Omit<Notification, "id" | "userId" | "createdAt" | "readAt">) {
  const db = mockDb();
  db.notifications.push({ id: `n-${++db.seq}`, userId, createdAt: now(), readAt: null, ...n });
}
