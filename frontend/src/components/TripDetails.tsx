import { Link } from "@tanstack/react-router";
import { Navigation } from "lucide-react";
import { PlaceListSkeleton } from "@/components/skeletons";
import { LazyImage } from "@/components/ui/lazy-image";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { formatRange } from "@/lib/pricing";
import { estimateTrip, withCostDefaults } from "@/lib/trip-cost";
import { cn } from "@/lib/utils";
import type { Trip } from "@/types/app";

/** A trip's places in visiting order, and what the day is likely to cost. */
function useTripPlan(trip: Trip) {
  const { getById, isLoading } = usePlacesCatalog();
  const places = [...trip.stops]
    .sort((a, b) => a.order - b.order)
    .map((stop) => getById(stop.placeId))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  return { places, isLoading, cost: estimateTrip(places, withCostDefaults(trip.costSettings)) };
}

/** e.g. "2 stops · about 6,940–7,000 ETB for 2 people, including transport" */
export function TripSummary({ trip, className }: { trip: Trip; className?: string }) {
  const { cost } = useTripPlan(trip);
  return (
    <p className={className}>
      {`${trip.stops.length} stop${trip.stops.length === 1 ? "" : "s"} · about ${formatRange(
        cost.total,
      )} for ${cost.people} ${cost.people === 1 ? "person" : "people"}, including transport`}
    </p>
  );
}

/** The stops with their costs, and directions to the first one. */
export function TripStops({ trip, cardClassName }: { trip: Trip; cardClassName?: string }) {
  const { places, isLoading, cost } = useTripPlan(trip);
  const first = places[0];
  const card = cn("rounded-2xl bg-card ring-1 ring-border", cardClassName);

  return (
    <>
      {places.length === 0 && isLoading ? (
        <PlaceListSkeleton count={Math.min(4, Math.max(1, trip.stops.length))} />
      ) : places.length === 0 ? (
        <p className={cn(card, "p-6 text-center text-sm text-muted-foreground")}>
          This trip has no stops yet.
        </p>
      ) : (
        <ol className="space-y-3">
          {places.map((place, i) => {
            const stopCost = cost.stops[i];
            return (
              <li key={place.id} className={cn(card, "flex items-center gap-4 p-4")}>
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
          })}
        </ol>
      )}
      {places.length > 1 && (
        <p className="mt-4 text-sm text-muted-foreground">
          Transport between stops: about {formatRange(cost.transport)} by ride-hailing.
        </p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        Prices are estimates and may be out of date. Bring cash and TeleBirr.
      </p>
      {first && (
        <div className="mt-6">
          <Link
            to="/map"
            search={{ to: first.id }}
            className="inline-flex w-full max-w-md items-center justify-center gap-2 rounded-full bg-primary py-3 font-semibold text-primary-foreground"
          >
            <Navigation className="h-4 w-4" />
            Directions to first stop
          </Link>
        </div>
      )}
    </>
  );
}
