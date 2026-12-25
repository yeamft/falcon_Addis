import { Link } from "@tanstack/react-router";
import { Bookmark, Calendar, MapPin } from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { useAppStore } from "@/hooks/use-app-store";
import { EVENT_CATEGORY_LABEL, eventCategoryOf } from "@/lib/event-categories";
import { cn } from "@/lib/utils";
import { LazyImage } from "@/components/ui/lazy-image";

/** Compact event card: photo with date and price, then category, name and area. */
export function WebEventCard({ event }: { event: Destination }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(event.id);

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-[var(--web-border)] bg-card transition-shadow hover:shadow-md">
      <Link to="/places/$id" params={{ id: event.id }} className="block">
        <div className="relative aspect-[16/10] overflow-hidden bg-[var(--web-border)]">
          <LazyImage
            src={event.image}
            alt=""
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
          {event.eventDate && (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-neutral-900 shadow-sm">
              <Calendar className="h-3 w-3" />
              {event.eventDate}
            </span>
          )}
        </div>
        <div className="p-3">
          <p className="text-[11px] font-semibold tracking-wide text-[var(--web-muted)] uppercase">
            {EVENT_CATEGORY_LABEL[eventCategoryOf(event)]}
          </p>
          <h3 className="mt-0.5 line-clamp-2 font-display sm:line-clamp-1 text-[0.95rem] font-bold text-[var(--web-brown-dark)] group-hover:text-[var(--web-olive)]">
            {event.name}
          </h3>
          <p className="mt-1 flex items-center justify-between gap-2 text-xs text-[var(--web-muted)]">
            <span className="flex min-w-0 items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{event.neighborhood}</span>
            </span>
            {event.eventPrice && (
              <span className="shrink-0 font-semibold text-[var(--web-brown-dark)]">
                {event.eventPrice}
              </span>
            )}
          </p>
        </div>
      </Link>
      <button
        type="button"
        onClick={() => toggleSave(event.id)}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${event.name} from saved` : `Save ${event.name}`}
        className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-neutral-900 shadow-sm transition hover:bg-white"
      >
        <Bookmark className={cn("h-4 w-4", saved && "fill-current text-[var(--web-olive)]")} />
      </button>
    </article>
  );
}
