import { Link } from "@tanstack/react-router";
import { Bookmark, Calendar, MapPin } from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { useAppStore } from "@/hooks/use-app-store";

export function WebEventCard({ event }: { event: Destination }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(event.id);

  return (
    <article className="web-place-card group overflow-hidden">
      <Link to="/places/$id" params={{ id: event.id }} className="block">
        <div className="relative aspect-[16/9] overflow-hidden bg-[var(--web-border)]">
          <img
            src={event.image}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
          {event.eventDate && (
            <span className="web-badge web-badge-tan absolute left-3 top-3 shadow-sm">
              <Calendar className="h-3 w-3" />
              {event.eventDate}
            </span>
          )}
          {event.eventPrice && (
            <span className="absolute bottom-3 right-3 rounded-md bg-[var(--web-brown-dark)] px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              {event.eventPrice}
            </span>
          )}
        </div>
        <div className="p-4">
          <p className="web-eyebrow !text-[10px]">Event · {event.neighborhood}</p>
          <h3 className="mt-1 line-clamp-2 font-display text-lg font-bold leading-snug text-[var(--web-brown-dark)] group-hover:text-[var(--web-olive)]">
            {event.name}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-[var(--web-muted)]">{event.tagline}</p>
          <p className="mt-3 flex items-center gap-1 text-xs text-[var(--web-muted)]">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {event.neighborhood}
          </p>
        </div>
      </Link>
      <div className="flex gap-2 border-t border-[var(--web-border)] p-3">
        <button
          type="button"
          onClick={() => toggleSave(event.id)}
          className={`web-btn-secondary flex-1 !py-2 !text-xs ${saved ? "!border-[var(--web-olive)] !text-[var(--web-olive)]" : ""}`}
        >
          <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-current" : ""}`} />
          {saved ? "Saved" : "Save"}
        </button>
        <Link to="/places/$id" params={{ id: event.id }} className="web-btn-primary flex-1 !py-2 !text-xs">
          Details
        </Link>
      </div>
    </article>
  );
}
