import { createFileRoute, Link } from "@tanstack/react-router";
import { Route as RouteIcon, Plus, Copy } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ResponsiveLayout, WebPageShell, webCard } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { tripTemplates } from "@/lib/trip-templates";
import { shareWhatsApp } from "@/lib/share";

export const Route = createFileRoute("/trips")({
  component: TripsPage,
});

function TripsPage() {
  const { trips, createTripFromTemplate, deleteTrip } = useAppStore();
  const { getById } = usePlacesCatalog();
  const { t } = useI18n();

  const templatesBlock = (
    <div className="space-y-3">
      {tripTemplates.map((tmpl) => (
        <button
          key={tmpl.id}
          type="button"
          onClick={() => {
            createTripFromTemplate(tmpl.id, tmpl.title, tmpl.placeIds);
            toast.success(`Created: ${tmpl.title}`);
          }}
          className={`${webCard} w-full p-4 text-left transition hover:ring-[var(--web-tan)]`}
        >
          <p className="font-semibold text-[var(--web-brown-dark)]">{tmpl.title}</p>
          <p className="text-sm text-[var(--web-muted)]">{tmpl.description}</p>
          <p className="mt-2 text-xs font-semibold text-[var(--web-tan)]">
            ~{tmpl.durationHours}h · {tmpl.estimatedBudget} ETB
          </p>
        </button>
      ))}
    </div>
  );

  const tripsBlock = (
    <div className="space-y-3">
      {trips.length === 0 ? (
        <p className={`${webCard} p-6 text-sm text-[var(--web-muted)]`}>
          No trips yet. Use a template or build your day.
        </p>
      ) : (
        trips.map((trip) => (
          <div key={trip.id} className={`${webCard} p-4`}>
            <Link
              to="/trips/$id"
              params={{ id: trip.id }}
              className="font-display text-lg font-bold text-[var(--web-brown-dark)] hover:underline"
            >
              {trip.title}
            </Link>
            <p className="mt-1 text-sm text-[var(--web-muted)]">
              {trip.stops.length} stops ·{" "}
              {trip.stops.map((s) => getById(s.placeId)?.name).filter(Boolean).join(" → ")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  shareWhatsApp(trip.title, window.location.origin + `/trips/${trip.id}`);
                  toast.success("Opening WhatsApp");
                }}
                className="rounded-full bg-[var(--web-bg)] px-4 py-1.5 text-xs font-semibold ring-1 ring-[var(--web-border)]"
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
                className="rounded-full bg-[var(--web-bg)] px-4 py-1.5 text-xs font-semibold ring-1 ring-[var(--web-border)]"
              >
                <Copy className="mr-1 inline h-3 w-3" /> Duplicate
              </button>
              <button
                type="button"
                onClick={() => deleteTrip(trip.id)}
                className="rounded-full px-4 py-1.5 text-xs font-semibold text-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  const web = (
    <WebPageShell
      title={t("tripAdvisor")}
      subtitle={t("myTrips")}
      headerExtra={
        <Link
          to="/trips/build"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--web-olive)] text-white"
        >
          <Plus className="h-5 w-5" />
        </Link>
      }
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-4 font-display text-xl font-bold text-[var(--web-brown-dark)]">
            {t("tripTemplates")}
          </h2>
          {templatesBlock}
        </section>
        <section>
          <h2 className="mb-4 font-display text-xl font-bold text-[var(--web-brown-dark)]">
            {t("myTrips")}
          </h2>
          {tripsBlock}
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
