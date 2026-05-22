import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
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

export function WebPlaceRow({ place }: { place: Destination }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(place.id);
  const distanceKm = (1.2 + (place.id.length % 5) * 0.4).toFixed(1);
  const walkMin = 8 + (place.id.length % 20);

  return (
    <article className="flex items-center gap-4 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-[var(--web-border)] transition hover:ring-[var(--web-tan)]">
      <Link
        to="/places/$id"
        params={{ id: place.id }}
        className="flex min-w-0 flex-1 items-center gap-4"
      >
        <img
          src={place.image}
          alt=""
          className="h-20 w-20 shrink-0 rounded-xl object-cover"
          loading="lazy"
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-base font-bold text-[var(--web-brown-dark)]">
            {place.name}
          </h3>
          <Stars rating={place.rating} />
          <p className="mt-1 text-xs text-[var(--web-muted)]">
            {distanceKm} km · {walkMin} min walk · {place.neighborhood}
          </p>
        </div>
      </Link>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleSave(place.id);
        }}
        className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
          saved
            ? "bg-[var(--web-olive)] text-white"
            : "bg-[var(--web-brown)] text-white hover:bg-[var(--web-brown-dark)]"
        }`}
      >
        {saved ? "Saved" : "Save"}
      </button>
    </article>
  );
}
