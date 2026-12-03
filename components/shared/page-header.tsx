import Link from "next/link";

/**
 * Top of every /app and /admin screen (StudentTopbar on the canvas): optional crumb, title, one line of
 * description, actions on the right. The shell's sticky bar holds only the user menu, so pages own this.
 */
export function PageHeader({
  title,
  description,
  crumb,
  actions,
}: {
  title: string;
  description?: React.ReactNode;
  crumb?: { label: string; href: string };
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        {crumb && (
          <Link href={crumb.href} className="text-[13px] text-muted-foreground hover:text-fg">
            {crumb.label}
          </Link>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-balance">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
