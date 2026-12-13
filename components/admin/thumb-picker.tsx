"use client";

import { Check, ImageOff, PlaySquare } from "lucide-react";
import Image from "next/image";

import { cn } from "@/lib/utils";

export type LibraryImage = { file: string; title: string; creator: string; license: string };

/**
 * Thumbnail picker over the image library (demo: openly licensed stock photos, credited on /credits;
 * real: images uploaded to Cloudinary). `null` = generated cover. Videos can also use YouTube's own
 * thumbnail (`"youtube"`), resolved by the save action.
 */
export function ThumbPicker({ value, onChange, library, shape, youtube }: { value: string | null; onChange: (v: string | null) => void; library: LibraryImage[]; shape: "tall" | "wide"; youtube?: boolean }) {
  const fits = library.filter((i) => (shape === "tall" ? i.file.includes("/eb-") : !i.file.includes("/eb-")));
  const rest = library.filter((i) => !fits.includes(i));
  const tile = cn("relative overflow-hidden rounded-lg border-2", shape === "tall" ? "aspect-[3/4]" : "aspect-video");
  const isYt = value === "youtube" || !!value?.includes("ytimg.com");
  return (
    <div className="flex flex-col gap-2">
      <div className={cn("grid max-h-72 gap-2 overflow-y-auto pr-1", shape === "tall" ? "grid-cols-4 sm:grid-cols-6 lg:grid-cols-8" : "grid-cols-3 sm:grid-cols-5 lg:grid-cols-6")}>
        <button type="button" onClick={() => onChange(null)} className={cn(tile, "grid place-items-center bg-surface-2 text-xs text-muted-foreground", value === null ? "border-brand" : "border-transparent")}>
          <span className="flex flex-col items-center gap-1"><ImageOff className="size-4" /> Generated</span>
        </button>
        {youtube && (
          <button type="button" onClick={() => onChange("youtube")} className={cn(tile, "grid place-items-center bg-surface-2 text-xs text-muted-foreground", isYt ? "border-brand" : "border-transparent")}>
            <span className="flex flex-col items-center gap-1"><PlaySquare className="size-4" /> From YouTube</span>
          </button>
        )}
        {[...fits, ...rest].map((i) => (
          <button key={i.file} type="button" title={`${i.title} · ${i.creator} (${i.license.toUpperCase()})`} onClick={() => onChange(i.file)} className={cn(tile, value === i.file ? "border-brand" : "border-transparent hover:border-border-strong")}>
            <Image src={i.file} alt={i.title} fill sizes="120px" className="object-cover" />
            {value === i.file && <span className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-brand text-brand-fg"><Check className="size-3" /></span>}
          </button>
        ))}
      </div>
      <span className="text-xs text-muted-foreground">Demo library: openly licensed stock photos (credits on /credits). The real build uploads to Cloudinary.</span>
    </div>
  );
}
