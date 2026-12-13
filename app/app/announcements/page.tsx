import { Megaphone } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { AnnouncementCard, MarkAllRead } from "@/components/student/announcement-card";
import { studentContext } from "@/lib/auth/context";
import { getSite } from "@/lib/data/admin";
import { getCounsellings } from "@/lib/data/catalog";
import { getAnnouncementsFor } from "@/lib/data/content";
import { ANNOUNCEMENT_CATEGORY_LABEL, type AnnouncementCategory } from "@/lib/data/types";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Announcements" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function Page(props: PageProps<"/app/announcements">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Announcements searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Announcements({ searchParams }: { searchParams: Promise<SP> }) {
  const { user, access } = await studentContext("/app/announcements");
  const sp = await searchParams;
  const [all, counsellings, site] = await Promise.all([getAnnouncementsFor(user.id, access.plan.slug), getCounsellings(), getSite()]);
  const focus = one(sp.id);
  const c = one(sp.c);
  const cat = one(sp.cat) as AnnouncementCategory | undefined;
  const unread = one(sp.unread) === "1";
  const list = all
    .filter((a) => a.id === focus || ((!c || a.counsellings.includes(c)) && (!cat || a.category === cat) && (!unread || !a.read)))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedAt!.getTime() - a.publishedAt!.getTime());
  const short = (code: string) => counsellings.find((x) => x.code === code)?.short ?? code;

  return (
    <>
      <PageHeader title="Announcements" description="Notices, results and schedule changes from every counselling." actions={<MarkAllRead disabled={!all.some((a) => !a.read)} />} />
      <form className="flex flex-wrap items-center gap-2" action="/app/announcements">
        <select name="c" defaultValue={c ?? ""} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="Counselling">
          <option value="">All counsellings</option>
          {counsellings.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
        </select>
        <select name="cat" defaultValue={cat ?? ""} className="h-9 rounded-xl border border-border-strong bg-surface px-2 text-sm" aria-label="Category">
          <option value="">All categories</option>
          {Object.entries(ANNOUNCEMENT_CATEGORY_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
        <label className="flex items-center gap-2 px-1 text-sm"><input type="checkbox" name="unread" value="1" defaultChecked={unread} className="size-4 accent-[var(--color-brand)]" /> Unread only</label>
        <button className="h-9 rounded-xl border border-border-strong px-3 text-sm font-medium hover:bg-surface-2">Apply</button>
      </form>
      {list.length === 0 ? (
        <EmptyState icon={<Megaphone />} title={unread ? "No unread announcements" : site.emptyTexts.announcements} />
      ) : (
        <div className="flex flex-col gap-3">
          {list.map((a) => (
            <AnnouncementCard
              key={a.id}
              focus={a.id === focus}
              a={{ id: a.id, title: a.title, summary: a.summary, body: a.body, date: formatDateTime(a.publishedAt!), tags: a.counsellings.map(short), category: ANNOUNCEMENT_CATEGORY_LABEL[a.category], officialUrl: a.officialUrl, attachments: a.attachments, pinned: a.pinned, read: a.read }}
            />
          ))}
        </div>
      )}
    </>
  );
}
