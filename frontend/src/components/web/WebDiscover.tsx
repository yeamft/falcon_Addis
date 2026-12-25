import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Gamepad2,
  Hotel,
  Landmark,
  Map as MapIcon,
  Moon,
  SearchX,
  Sparkles,
  Store,
  Trees,
  Utensils,
  Waves,
  X,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppStore } from "@/hooks/use-app-store";
import { useApiHealth } from "@/hooks/use-api-sync";
import { buildHomeShelves, type HomeShelf } from "@/lib/home-shelves";
import { filterDestinations, quickCategories } from "@/lib/mock-data";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { cn } from "@/lib/utils";
import { WebAppLayout, WebSectionHeader } from "./layout";
import { WebHero } from "./WebHero";
import { WebPlaceCard } from "./WebPlaceCard";
import { PlaceGridSkeleton, ShelvesSkeleton } from "@/components/skeletons";

const categoryIcons = {
  utensils: Utensils,
  hotel: Hotel,
  landmark: Landmark,
  coffee: Coffee,
  trees: Trees,
  moon: Moon,
  store: Store,
  map: MapIcon,
  waves: Waves,
  gamepad: Gamepad2,
} as const;

const RESULTS_LIMIT = 12;

export function WebDiscover() {
  const { discover, setDiscover } = useAppStore();
  const { data: apiOnline } = useApiHealth();
  const { destinations, events, isLoading } = usePlacesCatalog();

  const activeCategory = quickCategories.find((c) => c.id === discover.quickCategory);
  const browsing = Boolean(
    discover.query ||
    discover.quickCategory ||
    discover.neighborhood ||
    discover.openNow ||
    discover.recentlyVerified,
  );

  const results = browsing
    ? filterDestinations(destinations, {
        query: discover.query,
        chip: discover.chip,
        quickCategory: discover.quickCategory,
        neighborhood: discover.neighborhood,
        priceLevel: discover.priceLevel,
        openNow: discover.openNow,
        recentlyVerified: discover.recentlyVerified,
        cashOnly: discover.cashOnly,
        vibe: discover.vibe,
      }).sort((a, b) => b.rating - a.rating)
    : [];
  const shelves = browsing ? [] : buildHomeShelves(destinations, events);

  const resultsTitle = discover.query
    ? `Results for “${discover.query}”`
    : activeCategory
      ? activeCategory.label
      : "Places";

  const clearFilters = () =>
    setDiscover({
      query: "",
      quickCategory: null,
      neighborhood: null,
      openNow: false,
      recentlyVerified: false,
      chip: "All",
    });

  const scrollToContent = () =>
    document.getElementById("discover-content")?.scrollIntoView({ behavior: "smooth" });

  const pickCategory = (id: string | null) => {
    setDiscover({ quickCategory: id, chip: "All" });
    scrollToContent();
  };

  return (
    <WebAppLayout
      overlayHeader
      searchQuery={discover.query}
      onSearchChange={(query) => setDiscover({ query })}
    >
      <WebHero
        query={discover.query}
        onQueryChange={(query) => setDiscover({ query })}
        onSearch={scrollToContent}
        onPickCategory={pickCategory}
      />

      <div className="web-container py-10 lg:py-12">
        {/* Developer hint only — regular visitors just see cached listings. */}
        {import.meta.env.DEV && !apiOnline && (
          <Alert className="mb-8 border-amber-200 bg-amber-50 text-amber-950">
            <AlertTitle>API offline</AlertTitle>
            <AlertDescription>
              Showing cached listings. Start the backend with{" "}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">
                npm run dev
              </code>{" "}
              in <span className="font-medium">backend/</span>.
            </AlertDescription>
          </Alert>
        )}

        {/* One row of categories; "All" returns to the browsing rows. */}
        <div id="discover-content" className="scroll-mt-24">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            <CategoryChip
              label="All"
              active={!discover.quickCategory}
              onClick={() => pickCategory(null)}
            />
            {quickCategories.map((cat) => {
              const Icon = categoryIcons[cat.icon];
              const active = discover.quickCategory === cat.id;
              return (
                <CategoryChip
                  key={cat.id}
                  label={cat.label}
                  icon={<Icon className="h-4 w-4" strokeWidth={1.75} />}
                  active={active}
                  onClick={() => pickCategory(active ? null : cat.id)}
                />
              );
            })}
          </div>
        </div>

        {browsing ? (
          <section className="mt-8">
            <WebSectionHeader
              title={resultsTitle}
              action={
                <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={clearFilters}>
                  <X className="h-3.5 w-3.5" /> Clear
                </Button>
              }
            />
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={discover.openNow ? "default" : "outline"}
                size="sm"
                aria-pressed={discover.openNow}
                onClick={() => setDiscover({ openNow: !discover.openNow })}
              >
                Open now
              </Button>
              <Button
                type="button"
                variant={discover.recentlyVerified ? "default" : "outline"}
                size="sm"
                aria-pressed={discover.recentlyVerified}
                onClick={() => setDiscover({ recentlyVerified: !discover.recentlyVerified })}
              >
                Scout verified
              </Button>
              <span className="ml-1 text-sm text-muted-foreground">
                {results.length} {results.length === 1 ? "place" : "places"}
              </span>
            </div>

            {isLoading ? (
              <PlaceGridSkeleton className="web-grid-places" />
            ) : results.length === 0 ? (
              <Card className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                <SearchX className="h-8 w-8 text-muted-foreground" />
                <p className="font-semibold">No places match your search</p>
                <p className="max-w-sm text-sm text-muted-foreground">
                  Try a different word or remove a filter to see more places.
                </p>
                <Button size="sm" onClick={clearFilters}>
                  Show everything
                </Button>
              </Card>
            ) : (
              <>
                <div className="web-grid-places">
                  {results.slice(0, RESULTS_LIMIT).map((place) => (
                    <WebPlaceCard key={place.id} place={place} />
                  ))}
                </div>
                {results.length > RESULTS_LIMIT && (
                  <div className="mt-8 flex justify-center">
                    <Button variant="outline" asChild>
                      <Link to="/places">
                        Show all {results.length} places <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                )}
              </>
            )}
          </section>
        ) : isLoading ? (
          <ShelvesSkeleton />
        ) : (
          shelves.map((shelf) => <ShelfRow key={shelf.id} shelf={shelf} onSeeAll={pickCategory} />)
        )}

        <Card className="mt-14 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center lg:p-8">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight">Planning a day out?</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/trips/build">
                <Sparkles className="h-4 w-4" /> Plan a trip
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/map">
                <MapIcon className="h-4 w-4" /> Open map
              </Link>
            </Button>
          </div>
        </Card>
      </div>
    </WebAppLayout>
  );
}

function CategoryChip({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon?: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card hover:bg-secondary",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

/** One themed, horizontally scrollable row of listings. */
function ShelfRow({ shelf, onSeeAll }: { shelf: HomeShelf; onSeeAll: (id: string) => void }) {
  const seeAll =
    shelf.id === "events" ? (
      <Button variant="ghost" size="sm" className="h-8 text-xs" asChild>
        <Link to="/events">
          All events <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Button>
    ) : shelf.quickCategory ? (
      <Button
        variant="ghost"
        size="sm"
        className="h-8 text-xs"
        onClick={() => onSeeAll(shelf.quickCategory!)}
      >
        See all <ArrowRight className="h-3.5 w-3.5" />
      </Button>
    ) : (
      <Button variant="ghost" size="sm" className="h-8 text-xs" asChild>
        <Link to="/places">
          See all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </Button>
    );

  return (
    <section className="mt-12" aria-labelledby={`shelf-${shelf.id}`}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 id={`shelf-${shelf.id}`} className="web-section-title">
            {shelf.title}
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{shelf.subtitle}</p>
        </div>
        {seeAll}
      </div>
      <ScrollRow label={shelf.title}>
        {shelf.items.map((place) => (
          <div key={place.id} className="w-[17rem] shrink-0 snap-start">
            <WebPlaceCard place={place} />
          </div>
        ))}
      </ScrollRow>
    </section>
  );
}

/** Horizontal scroller with prev/next arrows, so mouse users can move it too. */
function ScrollRow({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);

    // Click-and-drag with the mouse (touch already scrolls natively).
    let startX = 0;
    let startLeft = 0;
    let dragging = false;
    let moved = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        el.style.scrollSnapType = "none";
        el.style.scrollBehavior = "auto";
        el.style.cursor = "grabbing";
        el.setPointerCapture(e.pointerId);
      }
      if (moved) el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      el.style.scrollSnapType = "";
      el.style.scrollBehavior = "";
      el.style.cursor = "";
    };
    // Swallow the click that ends a drag so cards don't open by accident.
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    const onDragStart = (e: DragEvent) => e.preventDefault(); // stop native image/link drag
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick, true);
    el.addEventListener("dragstart", onDragStart);

    return () => {
      el.removeEventListener("scroll", update);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick, true);
      el.removeEventListener("dragstart", onDragStart);
      ro.disconnect();
    };
  }, [update]);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };

  const arrow =
    "absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-[var(--web-border)] bg-card shadow-md transition hover:bg-secondary disabled:pointer-events-none disabled:opacity-0";

  return (
    <div className="group/row relative">
      <div
        ref={ref}
        className="no-scrollbar -mx-1 flex cursor-grab snap-x gap-5 overflow-x-auto scroll-smooth px-1 pb-2 select-none"
      >
        {children}
      </div>
      <button
        type="button"
        onClick={() => scrollBy(-1)}
        disabled={!canPrev}
        aria-label={`Scroll ${label} left`}
        className={cn(arrow, "-left-4")}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={() => scrollBy(1)}
        disabled={!canNext}
        aria-label={`Scroll ${label} right`}
        className={cn(arrow, "-right-4")}
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
