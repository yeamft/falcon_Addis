import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlaceCard } from "@/components/PlaceCard";
import { WebFiltersPanel } from "@/components/web/WebFiltersPanel";
import { WebPlaceCard } from "@/components/web/WebPlaceCard";
import { ResponsiveLayout, WebPageShell } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { filterDestinations } from "@/lib/mock-data";
import { usePlacesCatalog } from "@/lib/places-catalog";

export const Route = createFileRoute("/places/")({
  component: PlacesPage,
  head: () => ({ meta: [{ title: "Places — TRIP Addis" }] }),
});

function PlacesPage() {
  const { discover, setDiscover } = useAppStore();
  const { destinations } = usePlacesCatalog();
  const filtered = filterDestinations(destinations, {
    query: discover.query,
    chip: discover.chip,
    quickCategory: discover.quickCategory,
    neighborhood: discover.neighborhood,
    priceLevel: discover.priceLevel,
    openNow: discover.openNow,
    recentlyVerified: discover.recentlyVerified,
    cashOnly: discover.cashOnly,
    vibe: discover.vibe,
  });

  const web = (
    <WebPageShell
      title="Places"
      subtitle={`${filtered.length} scout-listed venues across Addis Ababa`}
      searchQuery={discover.query}
      onSearchChange={(query) => setDiscover({ query })}
      sidebar={<WebFiltersPanel resultCount={filtered.length} />}
    >
      {filtered.length === 0 ? (
        <div className="web-card flex flex-col items-center justify-center p-16 text-center">
          <p className="font-semibold text-[var(--web-brown-dark)]">No places match your filters</p>
          <p className="mt-2 text-sm text-[var(--web-muted)]">Try clearing filters or a different neighborhood.</p>
        </div>
      ) : (
        <div className="web-grid-places">
          {filtered.map((d) => (
            <WebPlaceCard key={d.id} place={d} />
          ))}
        </div>
      )}
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pb-3 pt-6">
        <h1 className="font-display text-2xl font-bold">Places</h1>
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-secondary px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={discover.query}
            onChange={(e) => setDiscover({ query: e.target.value })}
            placeholder="Search places…"
            className="flex-1 bg-transparent text-sm outline-none"
          />
        </div>
      </header>
      <div className="grid grid-cols-2 gap-3 px-4 pb-8">
        {filtered.map((d) => (
          <PlaceCard key={d.id} d={d} />
        ))}
      </div>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
