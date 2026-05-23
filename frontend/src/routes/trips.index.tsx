import { createFileRoute, Link } from "@tanstack/react-router";
import { Route as RouteIcon, Plus, Copy, Clock } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ResponsiveLayout, WebPageShell, WebSectionHeader, webCard } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { tripTemplates } from "@/lib/trip-templates";
import { shareWhatsApp } from "@/lib/share";

export const Route = createFileRoute("/trips/")({
  component: TripsIndexPage,
});

function TripsIndexPage() {
  const { trips, createTripFromTemplate, deleteTrip } = useAppStore();
  const { getById } = usePlacesCatalog();
  const { t } = useI18n();

  const web = (
    <WebPageShell
      title={t("tripAdvisor")}
      subtitle="Templates and your saved day plans"
      headerExtra={
        <Link to="/trips/build" className="web-btn-primary">
          <Plus className="h-4 w-4" />
          Build trip
        </Link>
      }
    >
      <div className="grid gap-10 xl:grid-cols-2">
        <section>
          <WebSectionHeader title={t("tripTemplates")} />
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
            {tripTemplates.map((tmpl) => (
              <button
                key={tmpl.id}
                type="button"
                onClick={() => {
                  createTripFromTemplate(tmpl.id, tmpl.title, tmpl.placeIds);
                  toast.success(`Created: ${tmpl.title}`);
                }}
                className="web-card web-card-hover p-5 text-left"
              >
                <p className="font-display font-bold text-[var(--web-brown-dark)]">{tmpl.title}</p>
                <p className="mt-1 text-sm text-[var(--web-muted)]">{tmpl.description}</p>
                <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-[var(--web-tan)]">
                  <Clock className="h-3.5 w-3.5" />
                  ~{tmpl.durationHours}h · {tmpl.estimatedBudget} ETB
                </p>
              </button>
            ))}
          </div>
        </section>

        <section>
          <WebSectionHeader title={t("myTrips")} />
          {trips.length === 0 ? (
            <div className="web-card p-10 text-center">
              <p className="text-sm text-[var(--web-muted)]">No trips yet. Pick a template or build your day.</p>
              <Link to="/trips/build" className="web-btn-primary mt-4 inline-flex">
                Start building
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {trips.map((trip) => (
                <article key={trip.id} className="web-card overflow-hidden">
                  <div className="border-b border-[var(--web-border)] bg-[var(--web-bg)]/60 px-5 py-4">
                    <Link
                      to="/trips/$id"
                      params={{ id: trip.id }}
                      className="font-display text-lg font-bold text-[var(--web-brown-dark)] hover:text-[var(--web-olive)]"
                    >
                      {trip.title}
                    </Link>
                    <p className="mt-1 text-sm text-[var(--web-muted)]">
                      {trip.stops.length} stops ·{" "}
                      {trip.stops.map((s) => getById(s.placeId)?.name).filter(Boolean).join(" → ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 px-5 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        shareWhatsApp(trip.title, window.location.origin + `/trips/${trip.id}`);
                        toast.success("Opening WhatsApp");
                      }}
                      className="web-btn-secondary !py-2 !text-xs"
                    >
                      Share
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        createTripFromTemplate(
                          trip.templateId ?? "copy",
                          `${trip.title} (copy)`,
                          trip.stops.map((s) => s.placeId),
                        );
                        toast.success("Trip duplicated");
                      }}
                      className="web-btn-secondary !py-2 !text-xs"
                    >
                      <Copy className="h-3.5 w-3.5" /> Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTrip(trip.id)}
                      className="web-btn-ghost !text-xs !text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="flex items-center justify-between px-5 pt-6">
        <div>
          <div className="flex items-center gap-2">
            <RouteIcon className="h-5 w-5 text-primary" />
            <h1 className="font-display text-2xl font-bold">{t("tripAdvisor")}</h1>
          </div>
          <p className="text-sm text-muted-foreground">{t("myTrips")}</p>
        </div>
        <Link
          to="/trips/build"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground"
        >
          <Plus className="h-5 w-5" />
        </Link>
      </header>
      <section className="mt-6 px-4">
        <h2 className="mb-3 font-display text-lg font-bold">{t("tripTemplates")}</h2>
        <div className="space-y-2">
          {tripTemplates.map((tmpl) => (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => {
                createTripFromTemplate(tmpl.id, tmpl.title, tmpl.placeIds);
                toast.success(`Created: ${tmpl.title}`);
              }}
              className="w-full rounded-2xl bg-card p-4 text-left ring-1 ring-border"
            >
              <p className="font-semibold">{tmpl.title}</p>
              <p className="text-xs text-muted-foreground">{tmpl.description}</p>
              <p className="mt-2 text-xs text-primary">
                ~{tmpl.durationHours}h · {tmpl.estimatedBudget} ETB
              </p>
            </button>
          ))}
        </div>
      </section>
      <section className="mt-6 px-4 pb-6">
        <h2 className="mb-3 font-display text-lg font-bold">{t("myTrips")}</h2>
        {trips.length === 0 ? (
          <p className="rounded-xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
            No trips yet. Use a template or build your day.
          </p>
        ) : (
          <div className="space-y-3">
            {trips.map((trip) => (
              <div key={trip.id} className="rounded-2xl bg-card p-4 ring-1 ring-border">
                <Link to="/trips/$id" params={{ id: trip.id }} className="font-display font-bold">
                  {trip.title}
                </Link>
                <p className="mt-1 text-xs text-muted-foreground">
                  {trip.stops.length} stops ·{" "}
                  {trip.stops.map((s) => getById(s.placeId)?.name).filter(Boolean).join(" → ")}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      shareWhatsApp(trip.title, window.location.origin + `/trips/${trip.id}`);
                      toast.success("Opening WhatsApp");
                    }}
                    className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold"
                  >
                    Share
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      createTripFromTemplate(
                        trip.templateId ?? "copy",
                        `${trip.title} (copy)`,
                        trip.stops.map((s) => s.placeId),
                      );
                      toast.success("Trip duplicated");
                    }}
                    className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold"
                  >
                    <Copy className="inline h-3 w-3" /> Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTrip(trip.id)}
                    className="rounded-lg px-3 py-1.5 text-xs text-destructive"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
