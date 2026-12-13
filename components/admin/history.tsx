import { getAudit, getUsersById } from "@/lib/data/admin";
import { formatDateTime } from "@/lib/format";

/** Footer of every edit page: who changed this and when (full log in Settings). */
export async function History({ entity, entityId, limit = 8 }: { entity: string; entityId?: string; limit?: number }) {
  const [rows, users] = await Promise.all([getAudit({ entity, entityId }), getUsersById()]);
  return (
    <section className="flex flex-col gap-2 rounded-2xl border border-border bg-surface p-4">
      <h2 className="text-sm font-semibold">History</h2>
      {rows.length === 0 ? <p className="text-sm text-muted-foreground">No changes logged yet.</p> : (
        <ul className="flex flex-col gap-1.5 text-sm">
          {rows.slice(0, limit).map((a) => (
            <li key={a.id} className="flex flex-wrap gap-x-2">
              <span className="text-muted-foreground tabular-nums">{formatDateTime(a.at)}</span>
              <span className="font-medium">{users[a.actorId]?.name ?? a.actorId}</span>
              <span>{a.summary}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
