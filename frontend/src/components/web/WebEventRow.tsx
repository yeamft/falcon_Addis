import { Link } from "@tanstack/react-router";
import { Calendar, ChevronRight, MapPin, Star } from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { useAppStore } from "@/hooks/use-app-store";
import { isRated } from "@/lib/rating";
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

export function WebEventRow({ event }: { event: Destination }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(event.id);

  return (
    <article className="web-card web-card-hover group flex items-stretch gap-4 overflow-hidden p-0">
      <Link
        to="/places/$id"
        params={{ id: event.id }}
        className="flex min-w-0 flex-1 items-center gap-4 p-4"
      >
        <LazyImage
          src={event.image}
          alt=""
          className="h-28 w-28 shrink-0 rounded-lg object-cover"
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-bold tracking-tight text-[var(--web-brown-dark)]">
            {event.name}
          </h3>
          <p className="mt-0.5 line-clamp-2 text-sm text-[var(--web-muted)]">{event.tagline}</p>
          <div className="mt-2">
            {isRated(event) ? (
              <Stars rating={event.rating} />
            ) : (
              <p className="text-xs font-semibold text-[var(--web-muted)]">New · no reviews yet</p>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
            {event.eventDate && (
              <span className="web-badge web-badge-tan">
                <Calendar className="h-3 w-3" />
                {event.eventDate}
              </span>
            )}
            {event.eventPrice && (
              <span className="font-semibold text-[var(--web-brown-dark)]">{event.eventPrice}</span>
            )}
            <span className="inline-flex items-center gap-1 text-[var(--web-muted)]">
              <MapPin className="h-3.5 w-3.5" />
              {event.neighborhood}
            </span>
          </div>
        </div>
        <ChevronRight className="hidden h-5 w-5 shrink-0 text-[var(--web-border)] transition group-hover:text-[var(--web-tan)] sm:block" />
      </Link>
      <div className="flex shrink-0 flex-col justify-center gap-2 border-l border-[var(--web-border)] bg-[var(--web-bg)]/50 px-4 py-4">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleSave(event.id);
          }}
          className={
            saved
              ? "web-btn-primary !px-3 !py-2 !text-xs"
              : "web-btn-secondary !px-3 !py-2 !text-xs"
          }
        >
          {saved ? "Saved" : "Save"}
        </button>
        <Link
          to="/places/$id"
          params={{ id: event.id }}
          className="web-btn-ghost justify-center !text-xs"
        >
          Details
        </Link>
      </div>
    </article>
  );
}
