import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { TripStops, TripSummary } from "@/components/TripDetails";
import { ResponsiveLayout, WebPageShell } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";

export const Route = createFileRoute("/trips/$id")({
  component: TripDetailPage,
});

/**
 * Where links to a trip land. Travelers see it inside their dashboard; the other roles'
 * dashboards have no trips section, so they get this page.
 */
function TripDetailPage() {
  const { id } = Route.useParams();
  const { user, trips } = useAppStore();
  const trip = trips.find((t) => t.id === id);

  if (user?.role === "customer") return <Navigate to="/dashboard" search={{ trip: id }} replace />;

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

  const web = (
    <WebPageShell
      title={trip.title}
      breadcrumb={[{ label: "Trips", to: "/trips" }, { label: trip.title }]}
    >
      <TripSummary trip={trip} className="mb-6 text-sm text-[var(--web-muted)]" />
      <TripStops trip={trip} />
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pt-6">
        <h1 className="font-display text-2xl font-bold">{trip.title}</h1>
        <TripSummary trip={trip} className="text-sm text-muted-foreground" />
      </header>
      <div className="px-4 pb-8 pt-4">
        <TripStops trip={trip} />
      </div>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
