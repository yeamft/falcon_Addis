import { Link } from "@tanstack/react-router";
import { Star, MapPin, ShieldCheck } from "lucide-react";
import { TYPE_LABEL } from "@/lib/categories";
import type { Destination } from "@/lib/mock-data";
import { cardPriceLabel } from "@/lib/pricing";
import { ratingText } from "@/lib/rating";
import { LazyImage } from "@/components/ui/lazy-image";

export function PlaceCard({ d, large = false }: { d: Destination; large?: boolean }) {
  return (
    <Link
      to="/places/$id"
      params={{ id: d.id }}
      preload="intent"
      className="group block cursor-pointer overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border transition hover:shadow-md"
    >
      <div className={`relative overflow-hidden ${large ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
        <LazyImage
          src={d.image}
          alt={d.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent p-3">
          <div className="flex items-center gap-2 text-white">
            {d.scoutVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success/90 px-2 py-0.5 text-[10px] font-semibold">
                <ShieldCheck className="h-3 w-3" /> Scout
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur">
              <MapPin className="h-3 w-3" /> {d.neighborhood}
            </span>
          </div>
        </div>
        {!d.isOpen && (
          <span className="absolute right-2 top-2 rounded-full bg-destructive/90 px-2 py-0.5 text-[10px] font-semibold text-destructive-foreground">
            Closed
          </span>
        )}
      </div>
      <div className="space-y-1 p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 font-display text-base font-semibold leading-tight">
            {d.name}
          </h3>
          <div className="flex shrink-0 items-center gap-1 text-sm">
            <Star className="h-3.5 w-3.5 fill-warning text-warning" />
            <span className="font-semibold">{ratingText(d)}</span>
          </div>
        </div>
        <p className="line-clamp-1 text-xs text-muted-foreground">{d.tagline}</p>
        <div className="flex items-center gap-2 pt-1 text-[11px] text-muted-foreground">
          {cardPriceLabel(d) && (
            <>
              <span className="font-semibold text-foreground">{cardPriceLabel(d)}</span>
              <span>·</span>
            </>
          )}
          <span>{d.cuisine ?? TYPE_LABEL[d.type]}</span>
        </div>
      </div>
    </Link>
  );
}
