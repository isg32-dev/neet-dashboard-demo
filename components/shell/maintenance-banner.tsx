import { getSettings } from "@/lib/data/admin";

/** A18 maintenance notice, shown on every surface while it is switched on. */
export async function MaintenanceBanner() {
  const s = await getSettings();
  if (!s.maintenance.on || !s.maintenance.text.trim()) return null;
  return <div role="status" className="bg-info-soft px-4 py-2 text-center text-sm text-info">{s.maintenance.text}</div>;
}
