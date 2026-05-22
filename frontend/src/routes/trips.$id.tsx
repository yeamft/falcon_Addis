import { createFileRoute, Link } from "@tanstack/react-router";
import { Navigation, GripVertical } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ResponsiveLayout, WebPageShell, webCard } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { usePlacesCatalog } from "@/lib/places-catalog";

export const Route = createFileRoute("/trips/$id")({
  component: TripDetailPage,
});

function TripDetailPage() {
  const { id } = Route.useParams();
  const { trips } = useAppStore();
  const { getById } = usePlacesCatalog();
  const trip = trips.find((t) => t.id === id);

  if (!trip) {
    const notFound = <p className="p-8 text-center text-muted-foreground">Trip not found</p>;
    return (
      <ResponsiveLayout
        web={
          <WebPageShell title="Trip not found">
            <p className="text-[var(--web-muted)]">This trip may have been deleted.</p>
            <Link to="/trips" className="mt-4 inline-block text-[var(--web-tan)]">
              ← Back to trips
            </Link>
          </WebPageShell>
        }
        mobile={<AppShell>{notFound}</AppShell>}
      />
    );
  }

  const budget = trip.stops.reduce((sum, s) => sum + (getById(s.placeId)?.priceLevel ?? 2) * 200, 0);

  const stopsList = (
    <ol className="space-y-3">
      {trip.stops
        .sort((a, b) => a.order - b.order)
        .map((stop, i) => {
          const place = getById(stop.placeId);
          if (!place) return null;
          return (
            <li key={stop.placeId} className={`${webCard} flex gap-4 p-4`}>
              <GripVertical className="h-5 w-5 shrink-0 text-[var(--web-muted)]" />
              <img src={place.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--web-tan)]">Stop {i + 1}</p>
                <p className="font-semibold text-[var(--web-brown-dark)]">{place.name}</p>
                <p className="text-sm text-[var(--web-muted)]">{place.neighborhood}</p>
              </div>
              <Link
                to="/navigate/$id"
                params={{ id: place.id }}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--web-olive)] text-white"
              >
                <Navigation className="h-5 w-5" />
              </Link>
            </li>
          );
        })}
    </ol>
  );

  const web = (
    <WebPageShell
      title={trip.title}
      subtitle={`Optimized route · ~${budget} ETB · bring cash & TeleBirr`}
    >
      <div className={`${webCard} mb-6 p-4 text-sm text-[var(--web-brown-dark)]`}>
        Advisory: Light traffic on Bole Rd. Rain possible after 18:00 — indoor backup suggested.
      </div>
      {stopsList}
      <button
        type="button"
        className="mt-8 w-full max-w-md rounded-full bg-[var(--web-brown)] py-3 font-semibold text-white"
      >
        Post-trip summary & review prompts
      </button>
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pt-6">
        <h1 className="font-display text-2xl font-bold">{trip.title}</h1>
        <p className="text-sm text-muted-foreground">
          Optimized route · ~{budget} ETB · bring cash & TeleBirr
        </p>
      </header>
      <div className="mx-4 mt-4 rounded-2xl bg-warning/15 p-3 text-xs">
        Advisory: Light traffic on Bole Rd. Rain possible after 18:00 — indoor backup suggested.
      </div>
      <ol className="mt-4 space-y-3 px-4 pb-6">
        {trip.stops
          .sort((a, b) => a.order - b.order)
          .map((stop, i) => {
            const place = getById(stop.placeId);
            if (!place) return null;
            return (
              <li key={stop.placeId} className="flex gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
                <GripVertical className="h-5 w-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-primary">Stop {i + 1}</p>
                  <p className="font-semibold">{place.name}</p>
                  <p className="text-xs text-muted-foreground">{place.neighborhood}</p>
                </div>
                <Link
                  to="/navigate/$id"
                  params={{ id: place.id }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground"
                >
                  <Navigation className="h-5 w-5" />
                </Link>
              </li>
            );
          })}
      </ol>
      <div className="px-4 pb-8">
        <button
          type="button"
          className="w-full rounded-2xl bg-primary py-3 font-semibold text-primary-foreground"
        >
          Post-trip summary & review prompts
        </button>
      </div>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
