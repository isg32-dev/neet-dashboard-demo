import Image from "next/image";

import { cn } from "@/lib/utils";

/** `hue` is a colour-wheel angle from the seed; it picks the nearest theme tone (no raw colours). */
const tone = (hue: number) => {
  const h = ((hue % 360) + 360) % 360;
  if (h < 30 || h >= 330) return "bg-danger-soft text-danger";
  if (h < 75) return "bg-warn-soft text-warn-fg";
  if (h < 180) return "bg-success-soft text-success";
  if (h < 230) return "bg-info-soft text-info";
  return "bg-brand-soft text-brand";
};

/**
 * Cover / thumbnail. With `image`, the photo fills the box and the title sits on a surface band at the
 * bottom (theme tokens, so it reads in light and dark). Without one, a generated cover from `hue`.
 * `sizes` is the rendered width hint for next/image.
 */
export function Cover({ hue, title, sub, image, sizes = "(min-width: 1024px) 25vw, 50vw", className, children }: { hue: number; title: string; sub?: string; image?: string | null; sizes?: string; className?: string; children?: React.ReactNode }) {
  if (image)
    return (
      <div className={cn("relative flex flex-col justify-end overflow-hidden rounded-xl bg-surface-2 p-0", className)}>
        <Image src={image} alt="" fill sizes={sizes} className="object-cover" />
        {(title || sub) && (
          <span className="relative m-2 flex flex-col gap-0.5 rounded-lg bg-surface/90 px-2.5 py-2 text-fg backdrop-blur-sm">
            {sub && <span className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">{sub}</span>}
            {title && <span className="line-clamp-2 text-xs leading-snug font-bold">{title}</span>}
          </span>
        )}
        {children}
      </div>
    );
  return (
    <div className={cn("relative flex flex-col justify-between overflow-hidden rounded-xl p-3", tone(hue), className)}>
      <span className="absolute -right-6 -bottom-8 size-28 rounded-full bg-current opacity-10" aria-hidden />
      <span className="absolute -top-10 -left-6 size-24 rounded-full bg-current opacity-5" aria-hidden />
      <span className="relative text-[11px] font-semibold tracking-wide uppercase opacity-80">{sub}</span>
      <span className="relative line-clamp-3 text-sm leading-snug font-bold">{title}</span>
      {children}
    </div>
  );
}
