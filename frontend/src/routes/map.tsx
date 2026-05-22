import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MapExplorer } from "@/components/MapExplorer";
import { PlaceCard } from "@/components/PlaceCard";
import { WebPlaceRow } from "@/components/web/WebPlaceRow";
import { ResponsiveLayout, WebPageShell, webPillClass } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { filterDestinations, neighborhoods } from "@/lib/mock-data";
import { usePlacesCatalog } from "@/lib/places-catalog";

export const Route = createFileRoute("/map")({
  component: MapPage,
});

function MapPage() {
  const { discover, setDiscover } = useAppStore();
  const { t } = useI18n();
  const { allItems } = usePlacesCatalog();
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const userLat = 8.995;
  const userLng = 38.79;

  const places = useMemo(
    () =>
      filterDestinations(allItems.filter((i) => i.type !== "event"), {
        query: discover.query,
        chip: discover.chip,
        quickCategory: discover.quickCategory,
        neighborhood: discover.neighborhood,
        priceLevel: discover.priceLevel,
        openNow: discover.openNow,
        recentlyVerified: discover.recentlyVerified,
        cashOnly: discover.cashOnly,
        vibe: discover.vibe,
      }),
    [discover],
  );

  const center = useMemo((): [number, number] => {
    const n = neighborhoods.find((x) => x.name === discover.neighborhood);
    return n ? [n.lat, n.lng] : [userLat, userLng];
  }, [discover.neighborhood]);

  const mapBlock = (
    <div className="h-[420px] overflow-hidden rounded-2xl ring-1 ring-[var(--web-border)]">
      <MapExplorer
        places={places}
        center={center}
        userLat={userLat}
        userLng={userLng}
        radiusKm={2}
        selectedId={selectedId}
      />
    </div>
  );

  const web = (
    <WebPageShell
      title={t("mapExplorer")}
      subtitle="Explore scout-verified places on the map"
      searchQuery={discover.query}
      onSearchChange={(query) => setDiscover({ query })}
    >
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">{mapBlock}</div>
        <div className="lg:col-span-2">
          <div className="mb-3 flex flex-wrap gap-2">
            {neighborhoods.slice(0, 6).map((n) => (
              <button
                key={n.name}
                type="button"
                onClick={() =>
                  setDiscover({ neighborhood: discover.neighborhood === n.name ? null : n.name })
                }
                className={webPillClass(discover.neighborhood === n.name)}
              >
                {n.name}
              </button>
            ))}
          </div>
          <div className="max-h-[360px] space-y-3 overflow-y-auto">
            {places.slice(0, 8).map((d) => (
              <button key={d.id} type="button" onClick={() => setSelectedId(d.id)} className="w-full text-left">
                <WebPlaceRow place={d} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pt-6">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          <h1 className="font-display text-2xl font-bold">{t("mapExplorer")}</h1>
        </div>
        <input
          value={discover.query}
          onChange={(e) => setDiscover({ query: e.target.value })}
          placeholder={t("searchPlaceholder")}
          className="mt-3 w-full rounded-xl bg-secondary px-4 py-2 text-sm outline-none"
        />
      </header>
      <div className="mx-4 mt-3 h-[45vh] min-h-[280px] overflow-hidden rounded-2xl ring-1 ring-border">
        <MapExplorer
          places={places}
          center={center}
          userLat={userLat}
          userLng={userLng}
          radiusKm={2}
          selectedId={selectedId}
        />
      </div>
      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-4">
        {neighborhoods.map((n) => (
          <button
            key={n.name}
            type="button"
            onClick={() => setDiscover({ neighborhood: discover.neighborhood === n.name ? null : n.name })}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
              discover.neighborhood === n.name ? "bg-primary text-primary-foreground" : "bg-secondary"
            }`}
          >
            {n.name}
          </button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 px-4 pb-6">
        {places.slice(0, 6).map((d) => (
          <button key={d.id} type="button" onClick={() => setSelectedId(d.id)} className="text-left">
            <PlaceCard d={d} />
          </button>
        ))}
      </div>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
