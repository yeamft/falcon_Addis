import { Link } from "@tanstack/react-router";
import { Search, MapPin, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DiscoverFiltersBar } from "@/components/DiscoverFilters";
import { MapExplorer } from "@/components/MapExplorer";
import { PlaceCard } from "@/components/PlaceCard";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { buildHomeShelves } from "@/lib/home-shelves";
import { filterDestinations } from "@/lib/mock-data";
import { usePlacesCatalog } from "@/lib/places-catalog";

export function MobileDiscover() {
  const { user, discover, setDiscover } = useAppStore();
  const { t } = useI18n();
  const { destinations, events } = usePlacesCatalog();

  const filteredDestinations = filterDestinations(destinations, {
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

  const filteredEvents = filterDestinations(events, {
    query: discover.query,
    neighborhood: discover.neighborhood,
    chip: "All",
  });

  const showEventsOnly = discover.chip === "Events";
  const browsing = Boolean(
    discover.query ||
    (discover.chip && discover.chip !== "All") ||
    discover.quickCategory ||
    discover.neighborhood ||
    discover.priceLevel ||
    discover.openNow ||
    discover.recentlyVerified ||
    discover.cashOnly ||
    discover.vibe,
  );
  const shelves = browsing ? [] : buildHomeShelves(destinations, events);
  const avatarInitial = (user?.name?.[0] ?? "G").toUpperCase();
  const center: [number, number] = [8.995, 38.79];

  return (
    <AppShell>
      <header className="px-5 pb-3 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {user ? `${t("selam")}, ${user.name.split(" ")[0]} 👋` : `${t("selam")} 👋`}
            </p>
          </div>
          <Link
            to="/profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary"
          >
            <span className="text-sm font-semibold">{avatarInitial}</span>
          </Link>
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-secondary px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={discover.query}
            onChange={(e) => setDiscover({ query: e.target.value })}
            placeholder={t("searchPlaceholder")}
            className="flex-1 bg-transparent text-sm outline-none"
          />
        </div>
      </header>

      {discover.neighborhood && (
        <div className="mx-4 mb-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
            <MapPin className="h-3 w-3" />
            {discover.neighborhood}
            <button type="button" onClick={() => setDiscover({ neighborhood: null })}>
              <X className="h-3 w-3" />
            </button>
          </span>
        </div>
      )}

      <DiscoverFiltersBar filters={discover} onChange={setDiscover} />

      {discover.viewMode === "map" && !showEventsOnly ? (
        <div className="mx-4 mt-4 h-[50vh] min-h-[300px] overflow-hidden rounded-2xl ring-1 ring-border">
          <MapExplorer
            places={filteredDestinations}
            center={center}
            userLat={center[0]}
            userLng={center[1]}
          />
        </div>
      ) : showEventsOnly ? (
        <Section title="Events" subtitle={`${filteredEvents.length} near you`} seeAllTo="/events">
          <div className="space-y-4 px-4 pb-6">
            {filteredEvents.map((e) => (
              <PlaceCard key={e.id} d={e} large />
            ))}
          </div>
        </Section>
      ) : browsing ? (
        <Section title="Results" subtitle={`${filteredDestinations.length} places`}>
          {filteredDestinations.length === 0 ? (
            <div className="mx-4 rounded-2xl bg-card p-6 text-center ring-1 ring-border">
              <p className="font-semibold">No places match your search</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a different word or remove a filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 px-4 pb-6 md:grid-cols-3">
              {filteredDestinations.map((d) => (
                <PlaceCard key={d.id} d={d} />
              ))}
            </div>
          )}
        </Section>
      ) : (
        <>
          <p className="mx-5 mt-3 text-[11px] text-muted-foreground">
            Demo listings: names, prices and ratings are examples.
          </p>
          {shelves.map((shelf) => (
            <Section
              key={shelf.id}
              title={shelf.title}
              subtitle={shelf.subtitle}
              seeAllTo={shelf.id === "events" ? "/events" : "/places"}
            >
              <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-4 pb-1">
                {shelf.items.map((d) => (
                  <div key={d.id} className="w-[62%] shrink-0 snap-start sm:w-[40%]">
                    <PlaceCard d={d} />
                  </div>
                ))}
              </div>
            </Section>
          ))}
          <div className="h-6" />
        </>
      )}
    </AppShell>
  );
}

function Section({
  title,
  subtitle,
  children,
  seeAllTo,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  seeAllTo?: string;
}) {
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-end justify-between px-5">
        <div>
          <h2 className="font-display text-lg font-bold">{title}</h2>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {seeAllTo && (
          <Link to={seeAllTo} className="text-xs font-semibold text-primary">
            See all
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
