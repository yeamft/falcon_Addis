import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Clock, MapPin, Plus, Route as RouteIcon } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ResponsiveLayout, WebPageShell, WebSectionHeader } from "@/components/web/layout";
import { SignInToPlan } from "@/components/SignInToPlan";
import { TripActions } from "@/components/TripActions";
import { useAppStore } from "@/hooks/use-app-store";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { formatRange } from "@/lib/pricing";
import { estimateTrip, withCostDefaults } from "@/lib/trip-cost";
import { tripTemplates } from "@/lib/trip-templates";
import type { Destination } from "@/lib/mock-data";
import type { Trip } from "@/types/app";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/trips/")({
  component: TripsIndexPage,
  head: () => ({ meta: [{ title: `Trips — ${BRAND}` }] }),
});

function TripsIndexPage() {
  const { user, trips, createTripFromTemplate } = useAppStore();
  const { getById } = usePlacesCatalog();
  const navigate = useNavigate();

  const placesOf = (ids: string[]) =>
    ids.map((id) => getById(id)).filter((d): d is Destination => Boolean(d));

  const costOf = (places: Destination[], trip?: Trip) => {
    if (places.length === 0) return null;
    const cost = estimateTrip(places, withCostDefaults(trip?.costSettings));
    return { text: formatRange(cost.total), people: cost.people, rough: cost.hasUncertainPrices };
  };

  const applyTemplate = async (id: string, title: string, placeIds: string[]) => {
    if (!user) {
      toast.info("Sign in to plan a trip");
      void navigate({ to: "/login", search: { redirect: "/trips" } });
      return;
    }
    try {
      const tripId = await createTripFromTemplate(id, title, placeIds);
      toast.success(`“${title}” added to your trips`);
      void navigate({ to: "/trips/$id", params: { id: tripId } });
    } catch (error) {
      toast.error(
        `Couldn't add “${title}”: ${error instanceof Error ? error.message : "Please try again"}`,
      );
    }
  };

  const sortedStops = (trip: Trip) => [...trip.stops].sort((a, b) => a.order - b.order);

  /* ------------------------------ pieces ------------------------------ */

  const tripCards = trips.map((trip) => {
    const places = placesOf(sortedStops(trip).map((s) => s.placeId));
    const cost = costOf(places, trip);
    return (
      <article key={trip.id} className="web-card flex flex-col p-5">
        <Link
          to="/trips/$id"
          params={{ id: trip.id }}
          className="font-display text-lg font-bold text-[var(--web-brown-dark)] hover:text-[var(--web-olive)]"
        >
          {trip.title}
        </Link>
        <p className="mt-1 line-clamp-2 text-sm text-[var(--web-muted)]">
          {places.length === 0 ? "No stops yet" : places.map((p) => p.name).join(" → ")}
        </p>
        <p className="mt-3 text-sm text-[var(--web-brown-dark)]">
          {places.length} {places.length === 1 ? "stop" : "stops"}
          {cost && (
            <>
              {" · "}
              <span className="font-semibold">
                {cost.rough ? "about " : ""}
                {cost.text}
              </span>{" "}
              for {cost.people}
            </>
          )}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--web-border)] pt-4">
          <Link to="/trips/$id" params={{ id: trip.id }} className="web-btn-primary !py-2 !text-xs">
            Open <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <TripActions
            trip={trip}
            buttonClassName="web-btn-secondary !py-2 !text-xs"
            deleteClassName="web-btn-ghost !text-xs !text-red-700"
          />
        </div>
      </article>
    );
  });

  const templateCards = tripTemplates.map((tmpl) => {
    const places = placesOf(tmpl.placeIds);
    const cost = costOf(places);
    return (
      <article key={tmpl.id} className="web-card flex flex-col p-5">
        <h3 className="font-display text-lg font-bold text-[var(--web-brown-dark)]">
          {tmpl.title}
        </h3>
        <p className="mt-1 text-sm text-[var(--web-muted)]">{tmpl.description}</p>
        <ol className="mt-4 space-y-1.5 text-sm text-[var(--web-brown-dark)]">
          {places.map((p, i) => (
            <li key={p.id} className="flex items-center gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--web-bg)] text-[11px] font-bold ring-1 ring-[var(--web-border)]">
                {i + 1}
              </span>
              <span className="truncate">{p.name}</span>
              <span className="ml-auto flex shrink-0 items-center gap-1 text-xs text-[var(--web-muted)]">
                <MapPin className="h-3 w-3" />
                {p.neighborhood}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--web-muted)]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> About {tmpl.durationHours} hours
          </span>
          {cost && (
            <span>
              <span className="font-semibold text-[var(--web-brown-dark)]">
                {cost.rough ? "about " : ""}
                {cost.text}
              </span>{" "}
              for {cost.people} people
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={() => void applyTemplate(tmpl.id, tmpl.title, tmpl.placeIds)}
          className="web-btn-primary mt-auto w-full !py-2.5 !text-sm"
          style={{ marginTop: "1.25rem" }}
        >
          {user ? "Use this plan" : "Sign in to use this plan"}
        </button>
      </article>
    );
  });

  const signedOut = <SignInToPlan redirect="/trips" title="Sign in to see your trips" />;

  const emptyTrips = (
    <div className="web-card flex flex-col items-center gap-3 p-10 text-center">
      <RouteIcon className="h-8 w-8 text-[var(--web-muted)]" />
      <p className="font-semibold text-[var(--web-brown-dark)]">You haven't planned a day yet</p>
      <Link to="/trips/build" className="web-btn-primary mt-1">
        <Plus className="h-4 w-4" /> Plan a new day
      </Link>
    </div>
  );

  const web = (
    <WebPageShell
      title="Trips"
      headerExtra={
        <Link to="/trips/build" className="web-btn-primary">
          <Plus className="h-4 w-4" />
          Plan a new day
        </Link>
      }
    >
      <section>
        <WebSectionHeader title="My trips" />
        {!user ? (
          signedOut
        ) : trips.length === 0 ? (
          emptyTrips
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{tripCards}</div>
        )}
      </section>

      <section className="mt-12">
        <WebSectionHeader title="Ready-made plans" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{templateCards}</div>
      </section>
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="flex items-center justify-between px-5 pt-6">
        <div>
          <h1 className="font-display text-2xl font-bold">Trips</h1>
        </div>
        <Link
          to="/trips/build"
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
        >
          <Plus className="h-4 w-4" /> New
        </Link>
      </header>
      <section className="mt-6 space-y-3 px-4">
        <h2 className="font-display text-lg font-bold">My trips</h2>
        {!user ? signedOut : trips.length === 0 ? emptyTrips : tripCards}
      </section>
      <section className="mt-8 space-y-3 px-4 pb-8">
        <h2 className="font-display text-lg font-bold">Ready-made plans</h2>
        {templateCards}
      </section>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
