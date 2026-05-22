import { Link } from "@tanstack/react-router";
import { Calendar, MapPin, Star } from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { useAppStore } from "@/hooks/use-app-store";

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i < Math.round(rating) ? "fill-[var(--web-tan)] text-[var(--web-tan)]" : "text-[var(--web-border)]"}`}
        />
      ))}
    </div>
  );
}

export function WebEventRow({ event }: { event: Destination }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(event.id);

  return (
    <article className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-[var(--web-border)] transition hover:ring-[var(--web-tan)]">
      <Link
        to="/places/$id"
        params={{ id: event.id }}
        className="flex min-w-0 flex-1 items-center gap-4"
      >
        <img
          src={event.image}
          alt=""
          className="h-24 w-24 shrink-0 rounded-xl object-cover"
          loading="lazy"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-lg font-bold text-[var(--web-brown-dark)]">
            {event.name}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-sm text-[var(--web-muted)]">{event.tagline}</p>
          <Stars rating={event.rating} />
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--web-muted)]">
            {event.eventDate && (
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--web-tan)]">
                <Calendar className="h-3.5 w-3.5" />
                {event.eventDate}
              </span>
            )}
            {event.eventPrice && (
              <span className="font-semibold text-[var(--web-brown-dark)]">{event.eventPrice}</span>
            )}
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {event.neighborhood}
            </span>
          </div>
        </div>
      </Link>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleSave(event.id);
          }}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
            saved
              ? "bg-[var(--web-olive)] text-white"
              : "bg-[var(--web-brown)] text-white hover:bg-[var(--web-brown-dark)]"
          }`}
        >
          {saved ? "Saved" : "Save"}
        </button>
        <Link
          to="/places/$id"
          params={{ id: event.id }}
          className="text-xs font-semibold text-[var(--web-brown)] hover:underline"
        >
          Details →
        </Link>
      </div>
    </article>
  );
}
