import { createFileRoute } from "@tanstack/react-router";
import { useMemo, type DependencyList } from "react";
import type { Destination } from "@/lib/mock-data";
import { Calendar } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlaceCard } from "@/components/PlaceCard";
import { WebEventCard } from "@/components/web/WebEventCard";
import { ResponsiveLayout, WebPageShell, WebSectionHeader, webPillClass } from "@/components/web/layout";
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
        <span className="web-badge web-badge-tan !px-4 !py-2 !text-sm">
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
        <WebSectionHeader
          title={activeEventFilter === "Tonight" ? "Happening tonight" : activeEventFilter}
        />

        {filteredEvents.length === 0 ? (
          <div className="web-card p-16 text-center text-sm text-[var(--web-muted)]">
            No events match this filter.
          </div>
        ) : (
          <div className="web-grid-places">
            {filteredEvents.map((e) => (
              <WebEventCard key={e.id} event={e} />
            ))}
          </div>
        )}
      </section>

      {filteredEvents.length > 0 && activeEventFilter !== "This week" && (
        <section className="mt-12">
          <WebSectionHeader title="More this week" />
          <div className="web-grid-places">
            {events
              .filter((e) => !filteredEvents.some((f) => f.id === e.id))
              .map((e) => (
                <WebEventCard key={`more-${e.id}`} event={e} />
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
