import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { writeAudit } from "@/lib/data/admin";
import { db } from "@/lib/db";
import { isMock } from "@/lib/mode";

/** Call from every staff write. Shown as the "History" footer on admin edit pages. */
export function audit(entry: {
  actorId: string;
  action: string;
  entity: string;
  entityId?: string | null;
  before?: Prisma.InputJsonValue;
  after?: Prisma.InputJsonValue;
  /** One line for the History footer, e.g. "Published “MCC R1 seat matrix”". */
  summary?: string;
}) {
  if (isMock) return writeAudit({ actorId: entry.actorId, action: entry.action, entity: entry.entity, entityId: entry.entityId ?? null, summary: entry.summary ?? entry.action });
  const data = { ...entry };
  delete data.summary;
  return db.auditLog.create({ data });
}
