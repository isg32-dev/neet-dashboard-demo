import { getAccess } from "@/lib/access";
import { getCurrentUser } from "@/lib/auth/user";
import { PERSONAS } from "@/lib/mock/seed-people";
import { isMock } from "@/lib/mode";
import { DemoSwitcher } from "./demo-switcher";

/** Mock mode only: "Demo data" strip with persona and plan switchers. Reads the session → <Suspense>. */
export async function DemoBar() {
  if (!isMock) return null;
  const user = await getCurrentUser();
  const plan = user && user.role === "student" ? (await getAccess(user.id)).plan.slug : null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-warn-soft px-4 py-1.5 text-xs text-warn-fg">
      <span><strong className="font-semibold">Demo mode.</strong> All colleges, ranks and people are fictional. Changes reset when the server restarts.</span>
      {user && <DemoSwitcher personas={PERSONAS.map((p) => ({ id: p.id, label: p.label }))} current={user.id} plan={plan} />}
    </div>
  );
}
