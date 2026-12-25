import { createFileRoute, Link } from "@tanstack/react-router";
import { Navigation } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ResponsiveLayout, WebPageShell } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { formatRange } from "@/lib/pricing";
import { estimateTrip, withCostDefaults } from "@/lib/trip-cost";
import { LazyImage } from "@/components/ui/lazy-image";
import { PlaceListSkeleton } from "@/components/skeletons";

export const Route = createFileRoute("/trips/$id")({
  component: TripDetailPage,
});

function TripDetailPage() {
  const { id } = Route.useParams();
  const { trips } = useAppStore();
  const { getById, isLoading } = usePlacesCatalog();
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

  const places = [...trip.stops]
    .sort((a, b) => a.order - b.order)
    .map((stop) => getById(stop.placeId))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const cost = estimateTrip(places, withCostDefaults(trip.costSettings));
  const summary = `${trip.stops.length} stop${trip.stops.length === 1 ? "" : "s"} · about ${formatRange(
    cost.total,
  )} for ${cost.people} ${cost.people === 1 ? "person" : "people"}, including transport`;

  const first = places[0];
  const directions = first ? (
    <Link
      to="/map"
      search={{ to: first.id }}
      className="inline-flex w-full max-w-md items-center justify-center gap-2 rounded-full bg-primary py-3 font-semibold text-primary-foreground"
    >
      <Navigation className="h-4 w-4" />
      Directions to first stop
    </Link>
  ) : null;

  const stopItems = places.map((place, i) => {
    const stopCost = cost.stops[i];
    return (
      <li
        key={place.id}
        className="flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-border"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
          {i + 1}
        </span>
        <LazyImage
          src={place.image}
          alt=""
          className="hidden h-16 w-16 rounded-xl object-cover sm:block"
        />
        <div className="min-w-0 flex-1">
          <Link
            to="/places/$id"
            params={{ id: place.id }}
            className="block truncate font-semibold hover:underline"
          >
            {place.name}
          </Link>
          <p className="truncate text-sm text-muted-foreground">{place.neighborhood}</p>
        </div>
        {stopCost && (
          <div className="shrink-0 text-right">
            <p className="text-sm font-semibold">{formatRange(stopCost)}</p>
            {stopCost.basis === "estimate" && (
              <p className="text-[11px] text-muted-foreground">rough estimate</p>
            )}
          </div>
        )}
      </li>
    );
  });

  const body = (
    <>
      {places.length === 0 && isLoading ? (
        <PlaceListSkeleton count={Math.min(4, Math.max(1, trip.stops.length))} />
      ) : places.length === 0 ? (
        <p className="rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-border">
          This trip has no stops yet.
        </p>
      ) : (
        <ol className="space-y-3">{stopItems}</ol>
      )}
      {places.length > 1 && (
        <p className="mt-4 text-sm text-muted-foreground">
          Transport between stops: about {formatRange(cost.transport)} by ride-hailing.
        </p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        Prices are estimates and may be out of date. Bring cash and TeleBirr.
      </p>
      <div className="mt-6">{directions}</div>
    </>
  );

  const web = (
    <WebPageShell
      title={trip.title}
      breadcrumb={[{ label: "Trips", to: "/trips" }, { label: trip.title }]}
    >
      <p className="mb-6 text-sm text-[var(--web-muted)]">{summary}</p>
      {body}
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pt-6">
        <h1 className="font-display text-2xl font-bold">{trip.title}</h1>
        <p className="text-sm text-muted-foreground">{summary}</p>
      </header>
      <div className="px-4 pb-8 pt-4">{body}</div>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
