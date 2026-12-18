import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { webCard } from "@/components/web/layout";

export function ScoutPlacesBrowse({ variant = "web" }: { variant?: "web" | "card" }) {
  const { destinations, events, isLoading } = usePlacesCatalog();
  const venues = destinations.filter((d) => d.type !== "event");
  const card = variant === "web" ? webCard : "rounded-2xl bg-card p-3 ring-1 ring-border";

  return (
    <section className="space-y-3">
      <h2 className="font-display text-lg font-bold text-[var(--web-brown-dark)]">
        Browse places & events
      </h2>
      <p className="text-sm text-[var(--web-muted)]">
        Reference listings when claiming bounties or submitting new venues.
      </p>
      {isLoading ? (
        <p className="text-sm text-[var(--web-muted)]">Loading catalog…</p>
      ) : (
        <>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-[var(--web-muted)]">
              Venues ({venues.length})
            </p>
            <ul className="max-h-48 space-y-2 overflow-y-auto">
              {venues.slice(0, 12).map((p) => (
                <li key={p.id} className={`${card} flex items-center justify-between gap-2 p-3`}>
                  <span className="text-sm font-medium">{p.name}</span>
                  <Link
                    to="/places/$id"
                    params={{ id: p.id }}
                    className="text-xs font-semibold text-[var(--web-tan)]"
                  >
                    Open
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-[var(--web-muted)]">
              Events ({events.length})
            </p>
            <ul className="max-h-36 space-y-2 overflow-y-auto">
              {events.map((e) => (
                <li key={e.id} className={`${card} flex items-center gap-2 p-3 text-sm`}>
                  <MapPin className="h-3 w-3 shrink-0 text-[var(--web-olive)]" />
                  <span className="font-medium">{e.name}</span>
                  <span className="text-xs text-[var(--web-muted)]">{e.neighborhood}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}
