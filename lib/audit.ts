import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

/** Call from every staff write. Shown as the "History" footer on admin edit pages. */
export function audit(entry: {
  actorId: string;
  action: string;
  entity: string;
  entityId?: string;
  before?: Prisma.InputJsonValue;
  after?: Prisma.InputJsonValue;
}) {
  return db.auditLog.create({ data: entry });
}
