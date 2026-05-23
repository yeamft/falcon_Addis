import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Coffee,
  Compass,
  Hotel,
  Landmark,
  Map as MapIcon,
  Moon,
  Navigation,
  ShieldCheck,
  Store,
  Trees,
  Utensils,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAppStore } from "@/hooks/use-app-store";
import { useApiHealth } from "@/hooks/use-api-sync";
import { filterDestinations, popularAreas, quickCategories } from "@/lib/mock-data";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { cn } from "@/lib/utils";
import { WebAppLayout } from "./layout";
import { WebHero } from "./WebHero";
import { WebPlaceCard } from "./WebPlaceCard";
import { WebPlaceRow } from "./WebPlaceRow";
import { WebSectionHeader } from "./layout";

const categoryIcons = {
  utensils: Utensils,
  hotel: Hotel,
  landmark: Landmark,
  coffee: Coffee,
  trees: Trees,
  moon: Moon,
  store: Store,
  map: MapIcon,
} as const;

const categoryAccent = {
  tan: "bg-[var(--web-tan-muted)] text-[var(--web-brown)]",
  green: "bg-[var(--web-olive-muted)] text-[var(--web-olive)]",
  brown: "bg-[#ebe4dc] text-[var(--web-brown-dark)]",
};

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

  const runSearch = () => {
    document.getElementById("discover-results")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <WebAppLayout searchQuery={discover.query} onSearchChange={(query) => setDiscover({ query })}>
      <WebHero
        placesCount={destinations.length}
        query={discover.query}
        onQueryChange={(query) => setDiscover({ query })}
        onSearch={runSearch}
      />

      <div className="web-container py-10 lg:py-12" id="discover-results">
        {!apiOnline && (
          <Alert className="mb-8 border-amber-200 bg-amber-50 text-amber-950">
            <AlertTitle>API offline</AlertTitle>
            <AlertDescription>
              Showing cached listings. Start the backend with{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">npm run dev</code> in{" "}
              <span className="font-medium">backend/</span>.
            </AlertDescription>
          </Alert>
        )}

        <section>
          <WebSectionHeader
            title="Browse by category"
            action={
              <Button variant="ghost" size="sm" className="h-8 text-xs" asChild>
                <Link to="/places">
                  All places <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            }
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
            {quickCategories.map((cat) => {
              const Icon = categoryIcons[cat.icon];
              const active = discover.quickCategory === cat.id;
              return (
                <Card
                  key={cat.id}
                  className={cn(
                    "cursor-pointer transition-all hover:shadow-md",
                    active && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                  )}
                  onClick={() =>
                    setDiscover({
                      quickCategory: active ? null : cat.id,
                      chip: "All",
                    })
                  }
                >
                  <CardContent className="flex flex-col items-center gap-2.5 px-3 py-5 text-center">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${categoryAccent[cat.tone]}`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </span>
                    <span className="text-xs font-semibold">{cat.label}</span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="mt-14">
          <WebSectionHeader
            title="Top rated this week"
            action={
              <Button variant="ghost" size="sm" className="h-8 text-xs" asChild>
                <Link to="/for-you">
                  Personalized picks <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            }
          />
          <div className="mb-6 flex flex-wrap gap-2">
            {[
              { label: "Scout verified", key: "verified" as const },
              { label: "Open now", key: "open" as const },
            ].map(({ label, key }) => {
              const active =
                (key === "open" && discover.openNow) || (key === "verified" && discover.recentlyVerified);
              return (
                <Button
                  key={label}
                  type="button"
                  variant={active ? "default" : "outline"}
                  size="sm"
                  onClick={() => {
                    if (key === "open") setDiscover({ openNow: !discover.openNow });
                    if (key === "verified") setDiscover({ recentlyVerified: !discover.recentlyVerified });
                  }}
                >
                  {label}
                </Button>
              );
            })}
          </div>
          <div className="web-grid-places">
            {topWeek.map((place) => (
              <WebPlaceCard key={`top-${place.id}`} place={place} />
            ))}
          </div>
        </section>

        <div className="mt-14 grid gap-10 xl:grid-cols-2">
          <Card className="p-6 lg:p-7">
            <WebSectionHeader title="Popular areas" />
            <div className="mb-5 flex flex-wrap gap-2">
              {popularAreas.map((area) => (
                <Button
                  key={area.name}
                  type="button"
                  variant={areaFilter === area.name ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDiscover({ neighborhood: area.name })}
                >
                  {area.name}
                </Button>
              ))}
            </div>
            <div className="space-y-3">
              {(popularList.length ? popularList : filtered.slice(0, 3)).map((place) => (
                <WebPlaceRow key={place.id} place={place} />
              ))}
            </div>
          </Card>

          <Card className="overflow-hidden border-primary/20 bg-gradient-to-br from-card to-muted/40 p-6 lg:p-8">
            <Badge className="mb-4">
              <Compass className="h-3 w-3" />
              Trip builder
            </Badge>
            <h2 className="font-display text-xl font-bold tracking-tight">Plan your perfect day</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Chain scout-verified stops, share with friends, and navigate by landmarks — not just street
              names.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link to="/trips/build">Build a trip</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/scout">Scout program</Link>
              </Button>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Navigation, text: "Landmark routes" },
                { icon: ShieldCheck, text: "Verified listings" },
                { icon: Coffee, text: "Open & crowd signals" },
              ].map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-2 rounded-lg border bg-background/80 px-3 py-2.5 text-xs font-semibold"
                >
                  <Icon className="h-4 w-4 shrink-0 text-primary" />
                  {text}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {savedPlaceIds.length > 0 && (
          <section className="mt-14">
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
