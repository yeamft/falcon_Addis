import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Coffee,
  Hotel,
  Landmark,
  Map,
  Mic,
  Moon,
  Search,
  Store,
  Trees,
  Utensils,
} from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";
import { useApiHealth } from "@/hooks/use-api-sync";
import { filterDestinations, popularAreas, quickCategories } from "@/lib/mock-data";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { WebAppLayout } from "./layout";
import { WebPlaceCard } from "./WebPlaceCard";
import { WebPlaceRow } from "./WebPlaceRow";
import { WebSectionHeader, webPillClass } from "./layout";

const categoryIcons = {
  utensils: Utensils,
  hotel: Hotel,
  landmark: Landmark,
  coffee: Coffee,
  trees: Trees,
  moon: Moon,
  store: Store,
  map: Map,
} as const;

const categoryAccent = {
  tan: "bg-[var(--web-tan-muted)] text-[var(--web-brown)]",
  green: "bg-[var(--web-olive-muted)] text-[var(--web-olive)]",
  brown: "bg-[#ebe4dc] text-[var(--web-brown-dark)]",
};

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1609137144819-7ae4f73348c7?auto=format&fit=crop&w=1600&q=80";

export function WebDiscover() {
  const { discover, setDiscover, savedPlaceIds } = useAppStore();
  const { data: apiOnline } = useApiHealth();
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

  const areaFilter = discover.neighborhood ?? popularAreas[0].name;
  const popularList = filtered.filter((d) => d.neighborhood === areaFilter).slice(0, 3);
  const topWeek = [...filtered].sort((a, b) => b.rating - a.rating).slice(0, 6);

  return (
    <WebAppLayout searchQuery={discover.query} onSearchChange={(query) => setDiscover({ query })}>
      <div className="web-container py-8 lg:py-10">
        {!apiOnline && (
          <p className="mb-6 rounded-lg border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
            API offline — showing cached listings. Start the backend with{" "}
            <code className="rounded bg-amber-100/80 px-1.5 py-0.5 font-mono text-xs">npm run dev</code> in{" "}
            <span className="font-medium">backend/</span>.
          </p>
        )}

        <section className="relative overflow-hidden rounded-2xl shadow-[var(--web-shadow-lg)]">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${HERO_IMAGE})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#2c241c]/85 via-[#2c241c]/50 to-transparent" />
          <div className="relative grid gap-10 px-8 py-14 lg:grid-cols-2 lg:items-center lg:px-12 lg:py-16">
            <div>
              <p className="web-eyebrow !text-white/70">Scout-verified city guide</p>
              <h1 className="mt-3 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white xl:text-5xl">
                Discover Addis Ababa like a local
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/85 lg:text-base">
                Verified places, landmark navigation, and day trips built for how the city actually works.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/places" className="web-btn-primary">
                  Browse places
                </Link>
                <Link to="/events" className="web-btn-secondary !border-white/30 !bg-white/10 !text-white hover:!bg-white/20">
                  See events
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white p-2 shadow-[var(--web-shadow-lg)]">
              <Search className="ml-3 h-5 w-5 shrink-0 text-[var(--web-muted)]" />
              <input
                value={discover.query}
                onChange={(e) => setDiscover({ query: e.target.value })}
                placeholder="Where do you want to go?"
                className="flex-1 bg-transparent py-3 text-sm text-[var(--web-brown-dark)] outline-none"
              />
              <button type="button" className="web-btn-primary !rounded-lg !px-5">
                Search
              </button>
              <button type="button" className="mr-1 p-2 text-[var(--web-muted)]" aria-label="Voice search">
                <Mic className="h-5 w-5" />
              </button>
            </div>
          </div>
        </section>

        <section className="mt-12">
          <WebSectionHeader
            title="Browse by category"
            action={
              <Link to="/places" className="web-btn-ghost text-xs">
                All places <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
            {quickCategories.map((cat) => {
              const Icon = categoryIcons[cat.icon];
              const active = discover.quickCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setDiscover({
                      quickCategory: active ? null : cat.id,
                      chip: "All",
                    })
                  }
                  className={`web-card web-card-hover flex flex-col items-center gap-2 px-3 py-5 text-center ${
                    active ? "ring-2 ring-[var(--web-olive)] ring-offset-2 ring-offset-[var(--web-bg)]" : ""
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${categoryAccent[cat.tone]}`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <span className="text-xs font-semibold text-[var(--web-brown-dark)]">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-12">
          <WebSectionHeader
            title="Top rated this week"
            action={
              <Link to="/for-you" className="web-btn-ghost text-xs">
                Personalized picks <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <div className="mb-5 flex flex-wrap gap-2">
            {[
              { label: "Scout verified", key: "verified" as const },
              { label: "Open now", key: "open" as const },
            ].map(({ label, key }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  if (key === "open") setDiscover({ openNow: !discover.openNow });
                  if (key === "verified") setDiscover({ recentlyVerified: !discover.recentlyVerified });
                }}
                className={webPillClass(
                  (key === "open" && discover.openNow) || (key === "verified" && discover.recentlyVerified),
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="web-grid-places">
            {topWeek.map((place) => (
              <WebPlaceCard key={`top-${place.id}`} place={place} />
            ))}
          </div>
        </section>

        <div className="mt-12 grid gap-10 xl:grid-cols-2">
          <section>
            <WebSectionHeader title="Popular areas" />
            <div className="mb-5 flex flex-wrap gap-2">
              {popularAreas.map((area) => (
                <button
                  key={area.name}
                  type="button"
                  onClick={() => setDiscover({ neighborhood: area.name })}
                  className={webPillClass(areaFilter === area.name)}
                >
                  {area.name}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              {(popularList.length ? popularList : filtered.slice(0, 3)).map((place) => (
                <WebPlaceRow key={place.id} place={place} />
              ))}
            </div>
          </section>

          <section className="web-card p-6">
            <h2 className="web-section-title">Plan your day</h2>
            <p className="mt-2 text-sm text-[var(--web-muted)]">
              Build a multi-stop route with scout-verified venues and share with friends.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link to="/trips/build" className="web-btn-primary">
                Build a trip
              </Link>
              <Link to="/map" className="web-btn-secondary">
                Open map
              </Link>
            </div>
            <ul className="mt-6 space-y-2 border-t border-[var(--web-border)] pt-6 text-sm text-[var(--web-muted)]">
              <li>· Landmark navigation when streets are unclear</li>
              <li>· Live open hours and crowd signals</li>
              <li>· Scout bounties to keep listings fresh</li>
            </ul>
          </section>
        </div>

        {savedPlaceIds.length > 0 && (
          <section className="mt-12">
            <WebSectionHeader title="Your saved places" />
            <div className="web-grid-places">
              {destinations
                .filter((d) => savedPlaceIds.includes(d.id))
                .map((place) => (
                  <WebPlaceCard key={`saved-${place.id}`} place={place} />
                ))}
            </div>
          </section>
        )}
      </div>
    </WebAppLayout>
  );
}
