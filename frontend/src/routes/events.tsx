import { createFileRoute } from "@tanstack/react-router";
import { useMemo, type DependencyList } from "react";
import type { Destination } from "@/lib/mock-data";
import { Calendar, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlaceCard } from "@/components/PlaceCard";
import { WebEventRow } from "@/components/web/WebEventRow";
import { ResponsiveLayout, WebPageShell, webPillClass } from "@/components/web/layout";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { useAppStore } from "@/hooks/use-app-store";

export const Route = createFileRoute("/events")({
  component: EventsPage,
  head: () => ({
    meta: [{ title: "Events in Addis Ababa — TRIP" }],
  }),
});

const filters = ["Tonight", "This week", "Live music", "Rooftop", "Free"] as const;

function useFilteredEvents(activeEventFilter: string, events: Destination[]) {
  return useMemo(() => {
    switch (activeEventFilter) {
      case "This week":
        return events;
      case "Live music":
        return events.filter((e) => e.tags.includes("live music") || e.tags.includes("jazz"));
      case "Rooftop":
        return events.filter((e) => e.tags.includes("rooftop"));
      case "Free":
        return events.filter((e) => e.eventPrice?.toLowerCase().includes("free"));
      case "Tonight":
        return events.filter(
          (e) => e.tags.includes("tonight") || e.eventDate?.toLowerCase().includes("tonight"),
        );
      default:
        return events;
    }
  }, [activeEventFilter, events]);
}

function EventsPage() {
  const { activeEventFilter, setEventFilter } = useAppStore();
  const { events } = usePlacesCatalog();
  const filteredEvents = useFilteredEvents(activeEventFilter, events);

  const web = (
    <WebPageShell
      title="Events"
      subtitle="Live now and coming up across the city"
      headerExtra={
        <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[var(--web-brown-dark)] ring-1 ring-[var(--web-border)]">
          {filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"}
        </span>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setEventFilter(f)}
            className={webPillClass(activeEventFilter === f)}
          >
            {f}
          </button>
        ))}
      </div>

      <section className="mt-8">
            <div className="mb-4 flex items-center gap-2">
              <h2 className="font-display text-xl font-bold text-[var(--web-brown-dark)]">
                {activeEventFilter === "Tonight" ? "Happening tonight" : activeEventFilter}
              </h2>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white ring-1 ring-[var(--web-border)]">
                <ChevronRight className="h-4 w-4" />
              </span>
            </div>

            {filteredEvents.length === 0 ? (
              <p className="rounded-2xl bg-white p-8 text-center text-sm text-[var(--web-muted)] ring-1 ring-[var(--web-border)]">
                No events match this filter.
              </p>
            ) : (
              <div className="grid gap-4 lg:grid-cols-2">
                {filteredEvents.map((e) => (
                  <WebEventRow key={e.id} event={e} />
                ))}
              </div>
            )}
          </section>

          {filteredEvents.length > 0 && activeEventFilter !== "This week" && (
            <section className="mt-10">
              <h2 className="mb-4 font-display text-xl font-bold text-[var(--web-brown-dark)]">
                More this week
              </h2>
              <div className="grid gap-4 lg:grid-cols-2">
                {events
                  .filter((e) => !filteredEvents.some((f) => f.id === e.id))
                  .map((e) => (
                    <WebEventRow key={`more-${e.id}`} event={e} />
                  ))}
              </div>
            </section>
          )}
    </WebPageShell>
  );

  const mobile = (
        <AppShell>
          <header className="px-5 pb-3 pt-6">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              <h1 className="font-display text-2xl font-bold">Events</h1>
            </div>
            <p className="text-sm text-muted-foreground">Live now and coming up across the city.</p>
          </header>

          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-4 pb-1">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setEventFilter(f)}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold ${
                  activeEventFilter === f
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-4 px-4 pb-6">
            {filteredEvents.length === 0 ? (
              <p className="rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-border">
                No events match this filter.
              </p>
            ) : (
              filteredEvents.map((e) => (
                <div key={e.id} className="rounded-2xl bg-card shadow-sm ring-1 ring-border">
                  <PlaceCard d={e} large />
                  <div className="flex items-center justify-between border-t border-border px-4 py-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                        {e.eventDate}
                      </p>
                      <p className="text-sm font-bold">{e.eventPrice}</p>
                    </div>
                    <div className="text-right text-xs text-muted-foreground">
                      <p>{e.neighborhood}</p>
                      <p>Near {e.nearestLandmark}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
