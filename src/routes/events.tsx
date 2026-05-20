import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Calendar } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlaceCard } from "@/components/PlaceCard";
import { events } from "@/lib/mock-data";
import { useMvpStore } from "@/hooks/use-mvp-store";

export const Route = createFileRoute("/events")({
  component: EventsPage,
  head: () => ({
    meta: [{ title: "Events in Addis Ababa — Addis Compass" }],
  }),
});

const filters = ["Tonight", "This week", "Live music", "Rooftop", "Free"];

function EventsPage() {
  const { activeEventFilter, setEventFilter } = useMvpStore();
  const filteredEvents = useMemo(() => {
    switch (activeEventFilter) {
      case "Live music":
        return events.filter((e) => e.tags.includes("live music") || e.tags.includes("jazz"));
      case "Rooftop":
        return events.filter((e) => e.tags.includes("rooftop"));
      case "Free":
        return events.filter((e) => e.eventPrice?.toLowerCase().includes("free"));
      default:
        return events;
    }
  }, [activeEventFilter]);

  return (
    <AppShell>
      <header className="px-5 pb-3 pt-6">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <h1 className="font-display text-2xl font-bold">Events</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Live now and coming up across the city.
        </p>
      </header>

      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-4 pb-1">
        {filters.map((f) => (
          <button
            key={f}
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
        {filteredEvents.map((e) => (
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
        ))}
      </div>
    </AppShell>
  );
}
