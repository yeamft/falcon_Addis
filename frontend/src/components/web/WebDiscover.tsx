import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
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
import { WebHeader } from "./WebHeader";
import { WebPlaceRow } from "./WebPlaceRow";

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

const toneClasses = {
  tan: "bg-[var(--web-tan)] text-white",
  green: "bg-[var(--web-olive)] text-white",
  brown: "bg-[var(--web-brown)] text-white",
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
  const popularList = filtered
    .filter((d) => d.neighborhood === areaFilter)
    .slice(0, 4);
  const topWeek = [...filtered]
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 4);

  return (
    <div className="min-h-dvh bg-[var(--web-bg)]">
      <WebHeader searchQuery={discover.query} onSearchChange={(query) => setDiscover({ query })} />

      <div className="mx-auto max-w-7xl px-6 py-6 lg:px-8">
        {!apiOnline && (
          <p className="mb-4 rounded-xl bg-amber-50 px-4 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
            API offline — showing local data. Run{" "}
            <code className="rounded bg-amber-100 px-1">npm run dev:api</code> in frontend.
          </p>
        )}

        <section className="relative overflow-hidden rounded-3xl">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${HERO_IMAGE})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/35 to-black/20" />
          <div className="relative px-8 py-14 md:py-20">
            <span className="text-xs font-medium uppercase tracking-widest text-white/70">Hero</span>
            <h1 className="mt-2 max-w-xl font-display text-4xl font-extrabold leading-tight text-white md:text-5xl">
              Discover Addis Ababa Like a Local
            </h1>
            <p className="mt-3 max-w-md text-sm text-white/85">
              Scout-verified places, landmark navigation, and trips built for how Addis actually works.
            </p>
            <div className="mx-auto mt-10 flex max-w-2xl items-center gap-3 rounded-full bg-white px-5 py-3.5 shadow-lg">
              <Search className="h-5 w-5 shrink-0 text-[var(--web-muted)]" />
              <input
                value={discover.query}
                onChange={(e) => setDiscover({ query: e.target.value })}
                placeholder="Where do you want to go?"
                className="flex-1 bg-transparent text-sm outline-none"
              />
              <button type="button" className="text-[var(--web-muted)]" aria-label="Voice search">
                <Mic className="h-5 w-5" />
              </button>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-4 flex items-center gap-2">
            <h2 className="font-display text-xl font-bold text-[var(--web-brown-dark)]">
              Quick Categories
            </h2>
            <button
              type="button"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white ring-1 ring-[var(--web-border)]"
              aria-label="See all categories"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
                  className={`flex flex-col items-center justify-center gap-3 rounded-2xl px-4 py-8 transition ${toneClasses[cat.tone]} ${
                    active ? "ring-4 ring-[var(--web-brown-dark)]/30" : "hover:opacity-90"
                  }`}
                >
                  <Icon className="h-7 w-7" strokeWidth={1.75} />
                  <span className="text-sm font-semibold">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <section>
            <div className="mb-4 flex items-center gap-2">
              <h2 className="font-display text-xl font-bold text-[var(--web-brown-dark)]">
                Popular Areas
              </h2>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white ring-1 ring-[var(--web-border)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="mb-4 flex flex-wrap gap-2">
              {popularAreas.map((area) => (
                <button
                  key={area.name}
                  type="button"
                  onClick={() => setDiscover({ neighborhood: area.name })}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    areaFilter === area.name
                      ? "bg-[var(--web-tan)] text-white"
                      : "bg-white text-[var(--web-brown-dark)] ring-1 ring-[var(--web-border)]"
                  }`}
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

          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[var(--web-brown-dark)]">
                Top Places This Week
              </h2>
              <Link to="/for-you" className="text-xs font-semibold text-[var(--web-brown)]">
                See all →
              </Link>
            </div>
            <div className="mb-4 flex flex-wrap gap-2">
              {["Scout verified", "Open now", "Near you"].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    if (tag === "Open now") setDiscover({ openNow: !discover.openNow });
                    if (tag === "Scout verified") setDiscover({ recentlyVerified: !discover.recentlyVerified });
                  }}
                  className="rounded-full bg-white px-4 py-1.5 text-sm font-medium text-[var(--web-brown-dark)] ring-1 ring-[var(--web-border)]"
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              {topWeek.map((place) => (
                <WebPlaceRow key={`top-${place.id}`} place={place} />
              ))}
            </div>
          </section>
        </div>

        {savedPlaceIds.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 font-display text-xl font-bold text-[var(--web-brown-dark)]">
              Your saved places
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {destinations
                .filter((d) => savedPlaceIds.includes(d.id))
                .map((place) => (
                  <WebPlaceRow key={`saved-${place.id}`} place={place} />
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
