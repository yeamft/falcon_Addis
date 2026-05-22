import { Link } from "@tanstack/react-router";
import { Search, MapPin, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DiscoverFiltersBar } from "@/components/DiscoverFilters";
import { MapExplorer } from "@/components/MapExplorer";
import { PlaceCard } from "@/components/PlaceCard";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { filterDestinations, neighborhoods } from "@/lib/mock-data";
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
  const trending = showEventsOnly ? [] : filteredDestinations.slice(0, 4);
  const hidden = showEventsOnly ? [] : filteredDestinations.filter((d) => d.difficulty === "tricky");
  const tonight = filteredEvents.slice(0, 2);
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
          <MapExplorer places={filteredDestinations} center={center} userLat={center[0]} userLng={center[1]} />
        </div>
      ) : showEventsOnly ? (
        <Section title="Events" subtitle={`${filteredEvents.length} near you`} seeAllTo="/events">
          <div className="space-y-4 px-4 pb-6">
            {filteredEvents.map((e) => (
              <PlaceCard key={e.id} d={e} large />
            ))}
          </div>
        </Section>
      ) : (
        <>
          {tonight.length > 0 && (
            <Section title="Tonight" seeAllTo="/events">
              <div className="no-scrollbar flex gap-3 overflow-x-auto px-4">
                {tonight.map((e) => (
                  <div key={e.id} className="w-[78%] shrink-0">
                    <PlaceCard d={e} large />
                  </div>
                ))}
              </div>
            </Section>
          )}
          <Section title="Trending" subtitle="Scout-verified">
            <div className="grid grid-cols-2 gap-3 px-4 md:grid-cols-4">
              {trending.map((d) => (
                <PlaceCard key={d.id} d={d} />
              ))}
            </div>
          </Section>
          <Section title="Neighborhoods">
            <div className="no-scrollbar flex gap-3 overflow-x-auto px-4">
              {neighborhoods.map((n) => (
                <button
                  key={n.name}
                  type="button"
                  onClick={() => setDiscover({ neighborhood: n.name })}
                  className="w-36 shrink-0 rounded-2xl bg-card p-4 text-left ring-1 ring-border"
                >
                  <p className="font-semibold">{n.name}</p>
                  <p className="text-xs text-muted-foreground">{n.vibe}</p>
                </button>
              ))}
            </div>
          </Section>
          {hidden.length > 0 && (
            <Section title="Hidden gems">
              <div className="space-y-3 px-4 pb-6">
                {hidden.map((d) => (
                  <Link
                    key={d.id}
                    to="/places/$id"
                    params={{ id: d.id }}
                    className="flex gap-3 rounded-2xl bg-card p-3 ring-1 ring-border"
                  >
                    <img src={d.image} alt="" className="h-20 w-20 rounded-xl object-cover" />
                    <div>
                      <p className="font-semibold">{d.name}</p>
                      <p className="text-xs text-muted-foreground">{d.tagline}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </Section>
          )}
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
