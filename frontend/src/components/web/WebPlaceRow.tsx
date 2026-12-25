import { Link } from "@tanstack/react-router";
import { ChevronRight, ShieldCheck, Star } from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { useAppStore } from "@/hooks/use-app-store";
import { isRated, ratingText } from "@/lib/rating";
import { cardPriceLabel } from "@/lib/pricing";
import { LazyImage } from "@/components/ui/lazy-image";

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3 w-3 ${i < Math.round(rating) ? "fill-[var(--web-tan)] text-[var(--web-tan)]" : "text-[var(--web-border)]"}`}
        />
      ))}
    </div>
  );
}

export function WebPlaceRow({ place }: { place: Destination }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(place.id);

  return (
    <article className="web-card web-card-hover group flex items-center gap-4 p-3">
      <Link
        to="/places/$id"
        params={{ id: place.id }}
        className="flex min-w-0 flex-1 items-center gap-4"
      >
        <LazyImage
          src={place.image}
          alt=""
          className="h-[4.5rem] w-[4.5rem] shrink-0 rounded-lg object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-display text-[15px] font-bold text-[var(--web-brown-dark)]">
              {place.name}
            </h3>
            {place.scoutVerified && (
              <span className="web-badge web-badge-olive">
                <ShieldCheck className="h-3 w-3" />
                Verified
              </span>
            )}
          </div>
          {isRated(place) ? (
            <Stars rating={place.rating} />
          ) : (
            <p className="text-xs font-semibold text-[var(--web-muted)]">New · no reviews yet</p>
          )}
          <p className="mt-1 text-xs text-[var(--web-muted)]">
            {cardPriceLabel(place) && (
              <>
                <span className="font-medium text-[var(--web-brown)]">{cardPriceLabel(place)}</span>
                <span className="mx-1.5 text-[var(--web-border)]">·</span>
              </>
            )}
            {place.neighborhood}
          </p>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-[var(--web-border)] transition group-hover:text-[var(--web-tan)]" />
      </Link>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleSave(place.id);
        }}
        className={
          saved ? "web-btn-primary !px-3 !py-2 !text-xs" : "web-btn-secondary !px-3 !py-2 !text-xs"
        }
      >
        {saved ? "Saved" : "Save"}
      </button>
    </article>
  );
}
