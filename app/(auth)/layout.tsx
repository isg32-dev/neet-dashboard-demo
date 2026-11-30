import { Brand } from "@/components/shell/brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-wrap">
      <aside className="flex flex-[1_1_420px] flex-col justify-between gap-8 bg-brand p-10 text-brand-fg max-md:hidden">
        <Brand inverted />
        <p className="max-w-md text-2xl font-semibold leading-snug tracking-tight">
          Your predictions, shortlist and alerts, saved in one place.
        </p>
        <span className="text-sm opacity-80">Not affiliated with NTA, MCC or any state authority.</span>
      </aside>
      <main className="flex flex-[1_1_420px] items-center justify-center px-6 py-10">{children}</main>
    </div>
  );
}
