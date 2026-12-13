import "server-only";

import type { PlanSlug } from "@/lib/access/features";
import { STOCK_IMAGES, type StockImage } from "@/lib/mock/thumbs";

export type { StockImage };
import { mockDb } from "@/lib/mock/store";
import { live, now } from "./runtime";
import { notify } from "./student";
import type { Announcement, Application, ApplicationStatus, Ebook, Playlist, Video, Webinar } from "./types";

const DAY = 86400000;
const visibleTo = (plans: PlanSlug[], plan: PlanSlug) => plans.includes(plan);

// ---------- announcements ----------

export type AnnouncementView = Announcement & { read: boolean };

export async function getAnnouncementsFor(userId: string, plan: PlanSlug): Promise<AnnouncementView[]> {
  await live();
  const db = mockDb();
  return structuredClone(
    db.announcements
      .filter((a) => a.status === "published" && visibleTo(a.plans, plan))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0))
      .map((a) => ({ ...a, read: db.announcementReads.has(`${userId}:${a.id}`) })),
  );
}

export async function markAnnouncementRead(userId: string, id: string | "all") {
  await live();
  const db = mockDb();
  for (const a of db.announcements) if (id === "all" || a.id === id) {
    if (!db.announcementReads.has(`${userId}:${a.id}`) && a.id === id) a.views++;
    db.announcementReads.add(`${userId}:${a.id}`);
  }
}

export async function listAnnouncements(): Promise<Announcement[]> {
  await live();
  return structuredClone(mockDb().announcements);
}

export async function getAnnouncement(id: string): Promise<Announcement | null> {
  await live();
  return structuredClone(mockDb().announcements.find((a) => a.id === id) ?? null);
}

/** Create or update. First publish with notify → notifications to students following those counsellings. */
export async function saveAnnouncement(input: Omit<Announcement, "id" | "views" | "clicks" | "notified" | "publishedAt"> & { id?: string; notify: boolean; publishAt?: Date | null }) {
  await live();
  const db = mockDb();
  let a = input.id ? db.announcements.find((x) => x.id === input.id) : undefined;
  const wasPublished = a?.status === "published";
  const { notify: doNotify, publishAt, ...fields } = input;
  if (!a) {
    a = { ...fields, id: `ann-${++db.seq}`, views: 0, clicks: 0, notified: false, publishedAt: null };
    db.announcements.unshift(a);
  } else Object.assign(a, fields);
  if (a.status === "published" && !wasPublished) a.publishedAt = now();
  if (a.status === "scheduled") a.publishedAt = publishAt ?? null;
  if (a.status === "published" && doNotify && !a.notified) {
    a.notified = true;
    for (const p of db.profiles)
      if (p.preferredCounsellings.some((c) => a!.counsellings.includes(c)))
        notify(p.userId, { kind: "announcement", text: `New: ${a.title}`, href: `/app/announcements?id=${a.id}` });
  }
  return a.id;
}

export async function deleteAnnouncement(id: string) {
  await live();
  const a = mockDb().announcements.find((x) => x.id === id);
  if (a) a.status = "archived";
}

// ---------- applications ----------

export function applicationStatus(a: Pick<Application, "startsAt" | "endsAt">, at = now()): ApplicationStatus {
  const t = at.getTime();
  if (t < a.startsAt.getTime()) return "upcoming";
  if (a.endsAt && t > a.endsAt.getTime()) return "closed";
  if (!a.endsAt) return t - a.startsAt.getTime() > 2 * DAY ? "closed" : "open";
  return a.endsAt.getTime() - t <= 7 * DAY ? "closing" : "open";
}

export type ApplicationView = Application & { status: ApplicationStatus; reminded: boolean };

export async function getApplicationsFor(userId: string, plan: PlanSlug): Promise<ApplicationView[]> {
  await live();
  const db = mockDb();
  return structuredClone(
    db.applications
      .filter((a) => a.published && visibleTo(a.plans, plan))
      .map((a) => ({ ...a, status: applicationStatus(a), reminded: db.reminders.has(`${userId}:${a.id}`) }))
      .sort((a, b) => (a.endsAt ?? a.startsAt).getTime() - (b.endsAt ?? b.startsAt).getTime()),
  );
}

export async function toggleReminder(userId: string, applicationId: string) {
  await live();
  const db = mockDb();
  const k = `${userId}:${applicationId}`;
  if (db.reminders.has(k)) db.reminders.delete(k);
  else db.reminders.add(k);
  return db.reminders.has(k);
}

export async function countApplicationClick(id: string) {
  await live();
  const a = mockDb().applications.find((x) => x.id === id);
  if (a) a.clicks++;
}

export async function listApplications(): Promise<(Application & { status: ApplicationStatus })[]> {
  await live();
  return structuredClone(mockDb().applications.map((a) => ({ ...a, status: applicationStatus(a) })));
}

export async function getApplication(id: string): Promise<Application | null> {
  await live();
  return structuredClone(mockDb().applications.find((a) => a.id === id) ?? null);
}

export async function saveApplication(input: Omit<Application, "id" | "clicks"> & { id?: string }) {
  await live();
  const db = mockDb();
  const a = input.id ? db.applications.find((x) => x.id === input.id) : undefined;
  if (a) {
    const extendedNow = input.extended && !a.extended;
    Object.assign(a, input);
    if (extendedNow)
      for (const k of db.reminders) if (k.endsWith(`:${a.id}`)) notify(k.split(":")[0]!, { kind: "deadline", text: `Extended: ${a.title}`, href: "/app/applications" });
    return a.id;
  }
  const id = `app-${++db.seq}`;
  db.applications.push({ ...input, id, clicks: 0 });
  return id;
}

export async function duplicateApplication(id: string) {
  await live();
  const db = mockDb();
  const a = db.applications.find((x) => x.id === id);
  if (!a) return null;
  const copy = { ...structuredClone(a), id: `app-${++db.seq}`, title: `${a.title} (copy)`, published: false, clicks: 0 };
  db.applications.push(copy);
  return copy.id;
}

export async function deleteApplication(id: string) {
  await live();
  const db = mockDb();
  db.applications = db.applications.filter((a) => a.id !== id);
}

// ---------- ebooks ----------

/** `fileUrl` is null when locked, so the PDF address never reaches a browser that can't open it. */
export type EbookView = Ebook & { locked: boolean; fileUrl: string | null; filePages: number };

// MOCK — every ebook serves the same generated PDF (see MOCKDATA.md). Real: Cloudinary authenticated URL.
const MOCK_PDF = "/mock/sample-ebook.pdf";

export async function getEbooksFor(userId: string, plan: PlanSlug, limit: string | null): Promise<{ items: EbookView[]; recent: string[] }> {
  await live();
  const db = mockDb();
  const items = db.ebooks
    .filter((e) => e.status === "published")
    .map((e) => {
      const locked = !(e.freeSample || (limit === "all" && visibleTo(e.plans, plan)));
      return { ...e, locked, fileUrl: locked ? null : MOCK_PDF, filePages: locked ? 0 : 6 };
    });
  return structuredClone({ items, recent: db.ebookOpens.get(userId) ?? [] });
}

export async function getEbook(slug: string): Promise<Ebook | null> {
  await live();
  return structuredClone(mockDb().ebooks.find((e) => e.slug === slug) ?? null);
}

export async function recordEbookOpen(userId: string, id: string, kind: "open" | "download") {
  await live();
  const db = mockDb();
  const e = db.ebooks.find((x) => x.id === id);
  if (!e) return;
  if (kind === "download") e.downloads++;
  else {
    e.opens++;
    db.ebookOpens.set(userId, [id, ...(db.ebookOpens.get(userId) ?? []).filter((x) => x !== id)].slice(0, 6));
  }
}

export async function listEbooks(): Promise<Ebook[]> {
  await live();
  return structuredClone(mockDb().ebooks);
}

export async function saveEbook(input: Omit<Ebook, "id" | "opens" | "downloads" | "updatedAt" | "slug"> & { id?: string; replacedFile?: boolean }) {
  await live();
  const db = mockDb();
  const { replacedFile, ...fields } = input;
  const e = input.id ? db.ebooks.find((x) => x.id === input.id) : undefined;
  if (e) {
    Object.assign(e, fields);
    if (replacedFile) e.updatedAt = now();
    return e.id;
  }
  const id = `eb-${++db.seq}`;
  db.ebooks.unshift({ ...fields, id, slug: `${fields.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}-${db.seq}`, opens: 0, downloads: 0, updatedAt: now() });
  return id;
}

// ---------- videos ----------

const isYouTubeThumb = (url: string | null) => !!url && /(^|\.)ytimg\.com\//.test(url.replace(/^https?:\/\//, ""));
export const youTubeThumb = (youtubeId: string) => `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;

export type VideoView = Video & { locked: boolean; watched: boolean };

export async function getVideosFor(userId: string, plan: PlanSlug, limit: string | null) {
  await live();
  const db = mockDb();
  const canAll = limit === "all";
  // Locked videos lose their YouTube id so it never reaches the browser.
  const videos: VideoView[] = db.videos.map((v) => {
    const locked = !(v.free || (canAll && visibleTo(v.plans, plan)));
    // A YouTube thumbnail URL contains the video id, so locked videos lose it too.
    const thumbnail = locked && isYouTubeThumb(v.thumbnail) ? null : v.thumbnail;
    return { ...v, youtubeId: locked ? null : v.youtubeId, thumbnail, locked, watched: db.watched.has(`${userId}:${v.id}`) };
  });
  const playlists = db.playlists.map((p) => ({
    ...p,
    locked: !(canAll && visibleTo(p.plans, plan)),
    thumbnail: p.videoIds.map((id) => videos.find((v) => v.id === id)?.thumbnail).find(Boolean) ?? null,
  }));
  return structuredClone({ videos, playlists, lastPlayed: db.lastPlayed.get(userId) ?? null });
}

export async function getVideo(id: string): Promise<Video | null> {
  await live();
  return structuredClone(mockDb().videos.find((v) => v.id === id) ?? null);
}

export async function getPlaylist(id: string): Promise<Playlist | null> {
  await live();
  return structuredClone(mockDb().playlists.find((p) => p.id === id) ?? null);
}

export async function recordPlay(userId: string, id: string) {
  await live();
  const db = mockDb();
  const v = db.videos.find((x) => x.id === id);
  if (v) v.plays++;
  db.lastPlayed.set(userId, id);
}

export async function toggleWatched(userId: string, id: string) {
  await live();
  const db = mockDb();
  const k = `${userId}:${id}`;
  if (db.watched.has(k)) db.watched.delete(k);
  else db.watched.add(k);
}

export async function listVideos() {
  await live();
  return structuredClone({ videos: mockDb().videos, playlists: mockDb().playlists });
}

export async function saveVideo(input: Omit<Video, "id" | "plays" | "publishedAt"> & { id?: string }) {
  await live();
  const db = mockDb();
  const v = input.id ? db.videos.find((x) => x.id === input.id) : undefined;
  if (v) return Object.assign(v, input).id;
  const id = `vid-${++db.seq}`;
  db.videos.unshift({ ...input, id, plays: 0, publishedAt: now() });
  return id;
}

export async function deleteVideo(id: string) {
  await live();
  const db = mockDb();
  db.videos = db.videos.filter((v) => v.id !== id);
  for (const p of db.playlists) p.videoIds = p.videoIds.filter((x) => x !== id);
}

export async function savePlaylist(input: Omit<Playlist, "id"> & { id?: string }) {
  await live();
  const db = mockDb();
  const p = input.id ? db.playlists.find((x) => x.id === input.id) : undefined;
  if (p) return Object.assign(p, input).id;
  const id = `pl-${++db.seq}`;
  db.playlists.push({ ...input, id });
  return id;
}

/** Mock "re-sync": re-checks availability. Real: YouTube Data API v3. */
export async function resyncVideos() {
  await live();
  return mockDb().videos.filter((v) => v.status === "unavailable").length;
}

// ---------- webinars ----------

export type WebinarView = Webinar & { reminded: boolean; live: boolean; joinable: boolean; past: boolean; slidesUrl: string | null };

export async function getWebinars(userId: string | null): Promise<WebinarView[]> {
  await live();
  const db = mockDb();
  const t = now().getTime();
  return structuredClone(
    db.webinars
      .filter((w) => w.status === "published" || !userId)
      .map((w) => {
        const start = w.startsAt.getTime();
        const end = start + w.durationMin * 60000;
        return { ...w, reminded: !!userId && db.webinarReminders.has(`${userId}:${w.id}`), live: t >= start && t <= end, joinable: t >= start - 15 * 60000 && t <= end, past: t > end, slidesUrl: w.slides ? MOCK_PDF : null };
      })
      .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime()),
  );
}

export async function getWebinar(id: string): Promise<Webinar | null> {
  await live();
  return structuredClone(mockDb().webinars.find((w) => w.id === id) ?? null);
}

export async function toggleWebinarReminder(userId: string, id: string) {
  await live();
  const db = mockDb();
  const k = `${userId}:${id}`;
  if (db.webinarReminders.has(k)) db.webinarReminders.delete(k);
  else db.webinarReminders.add(k);
}

export async function saveWebinar(input: Omit<Webinar, "id"> & { id?: string }) {
  await live();
  const db = mockDb();
  const w = input.id ? db.webinars.find((x) => x.id === input.id) : undefined;
  if (w) return Object.assign(w, input).id;
  const id = `web-${++db.seq}`;
  db.webinars.push({ ...input, id });
  return id;
}

// ---------- images ----------

/** The image library admins pick thumbnails from. Mock: openly licensed stock photos; real: Cloudinary folder. */
export async function getImageLibrary(): Promise<StockImage[]> {
  await live();
  return STOCK_IMAGES;
}
