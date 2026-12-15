import { Link } from "@tanstack/react-router";
import { MapPin, Star } from "lucide-react";
import { TYPE_LABEL } from "@/lib/categories";
import type { Destination } from "@/lib/mock-data";
import { fromPriceLabel } from "@/lib/pricing";
import { isRated, ratingText } from "@/lib/rating";

/** A place as one easy-to-scan row (photo left, details right), for mobile lists. */
export function PlaceRow({ d }: { d: Destination }) {
  const price = d.eventPrice ?? fromPriceLabel(d.prices) ?? "$".repeat(d.priceLevel);
  return (
    <Link
      to="/places/$id"
      params={{ id: d.id }}
      preload="intent"
      className="flex gap-3 rounded-2xl bg-card p-2.5 ring-1 ring-border transition active:scale-[0.99]"
    >
      <img
        src={d.image}
        alt=""
        loading="lazy"
        className="h-24 w-24 shrink-0 rounded-xl object-cover"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-center py-0.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {TYPE_LABEL[d.type]}
          {!d.isOpen && <span className="ml-1.5 text-destructive normal-case">· Closed</span>}
        </p>
        <p className="mt-0.5 line-clamp-2 font-semibold leading-snug">{d.name}</p>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{d.neighborhood}</span>
        </p>
        <div className="mt-1.5 flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold">
            <Star
              className={`h-3.5 w-3.5 ${isRated(d) ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`}
            />
            {ratingText(d)}
          </span>
          <span className="truncate font-semibold text-primary">{price}</span>
        </div>
      </div>
    </Link>
  );
}
