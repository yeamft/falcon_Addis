import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlaceCard } from "@/components/PlaceCard";
import { WebPlaceRow } from "@/components/web/WebPlaceRow";
import { ResponsiveLayout, WebPageShell, webCard } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { getContextualSuggestion, getForYouFeed } from "@/lib/recommendations";
import { PlaceGridSkeleton, PlaceListSkeleton } from "@/components/skeletons";

export const Route = createFileRoute("/for-you")({
  component: ForYouPage,
});

function ForYouPage() {
  const { user } = useAppStore();
  const { t } = useI18n();
  const { destinations, isLoading } = usePlacesCatalog();
  const hour = new Date().getHours();
  const feed = getForYouFeed(destinations, user, hour);
  const suggestion = getContextualSuggestion(hour, user?.preferences.fastingAware);

  const web = (
    <WebPageShell title={t("forYou")}>
      <div className={`${webCard} p-5 text-sm text-[var(--web-brown-dark)]`}>{suggestion}</div>
      {isLoading ? (
        <PlaceListSkeleton count={6} className="mt-6 grid gap-3 space-y-0 lg:grid-cols-2" />
      ) : (
        <div className="mt-6 grid gap-3 lg:grid-cols-2">
          {feed.map((d) => (
            <WebPlaceRow key={d.id} place={d} />
          ))}
        </div>
      )}
      <Link
        to="/trips/build"
        className="mt-8 block rounded-full bg-primary py-3.5 text-center text-sm font-semibold text-primary-foreground hover:opacity-90"
      >
        {t("buildTrip")} →
      </Link>
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pt-6">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h1 className="font-display text-2xl font-bold">{t("forYou")}</h1>
        </div>
      </header>
      <div className="mx-4 mt-4 rounded-2xl bg-accent p-4 text-sm text-accent-foreground">
        {suggestion}
      </div>
      {isLoading ? (
        <PlaceGridSkeleton count={4} className="mt-4 grid grid-cols-2 gap-3 px-4 pb-6" />
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 px-4 pb-6">
          {feed.map((d) => (
            <PlaceCard key={d.id} d={d} />
          ))}
        </div>
      )}
      <div className="px-4 pb-6">
        <Link
          to="/trips/build"
          className="block rounded-2xl bg-primary p-4 text-center font-semibold text-primary-foreground"
        >
          {t("buildTrip")} →
        </Link>
      </div>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
