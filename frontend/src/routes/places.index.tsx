import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MobileCategoryChips } from "@/components/MobileCategoryChips";
import { PlaceRow } from "@/components/PlaceRow";
import { WebFiltersPanel } from "@/components/web/WebFiltersPanel";
import { WebPlaceCard } from "@/components/web/WebPlaceCard";
import { ResponsiveLayout, WebPageShell } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { filterDestinations } from "@/lib/mock-data";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { BRAND } from "@/lib/brand";
import { CLEARED_FILTERS } from "@/lib/discover-filters";
import { PlaceGridSkeleton, PlaceListSkeleton } from "@/components/skeletons";

const PAGE_SIZE = 12;

export const Route = createFileRoute("/places/")({
  component: PlacesPage,
  head: () => ({ meta: [{ title: `Places — ${BRAND}` }] }),
});

function PlacesPage() {
  const { discover, setDiscover } = useAppStore();
  const { destinations, isLoading } = usePlacesCatalog();

  // Filters belong to this page: clear them when the visitor leaves the places section, so
  // the home page and others start fresh. Opening a place and coming back keeps them.
  const setDiscoverRef = useRef(setDiscover);
  useEffect(() => {
    setDiscoverRef.current = setDiscover;
  }, [setDiscover]);
  useEffect(
    () => () => {
      if (!window.location.pathname.startsWith("/places")) setDiscoverRef.current(CLEARED_FILTERS);
    },
    [],
  );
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
    goodFor: discover.goodFor,
  });

  // Back to page 1 whenever the filters change.
  const filterKey = JSON.stringify([
    discover.query,
    discover.chip,
    discover.quickCategory,
    discover.neighborhood,
    discover.priceLevel,
    discover.openNow,
    discover.recentlyVerified,
    discover.cashOnly,
    discover.vibe,
    discover.goodFor,
  ]);
  const [paging, setPaging] = useState({ key: filterKey, page: 1 });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = paging.key === filterKey ? Math.min(paging.page, pageCount) : 1;
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const goToPage = (next: number) => {
    setPaging({ key: filterKey, page: next });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const pager = (
    <Pager page={page} pageCount={pageCount} total={filtered.length} onChange={goToPage} />
  );

  const web = (
    <WebPageShell
      title="Places"
      searchQuery={discover.query}
      onSearchChange={(query) => setDiscover({ query })}
      sidebar={<WebFiltersPanel places={destinations} resultCount={filtered.length} />}
    >
      {isLoading ? (
        <PlaceGridSkeleton count={9} className="web-grid-places" />
      ) : filtered.length === 0 ? (
        <div className="web-card flex flex-col items-center justify-center p-16 text-center">
          <p className="font-semibold text-[var(--web-brown-dark)]">No places match your filters</p>
          <p className="mt-2 text-sm text-[var(--web-muted)]">
            Try clearing filters or a different neighborhood.
          </p>
        </div>
      ) : (
        <>
          <div className="web-grid-places">
            {pageItems.map((d) => (
              <WebPlaceCard key={d.id} place={d} />
            ))}
          </div>
          {pager}
        </>
      )}
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-5 pb-3 pt-5">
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
      <div className="px-5 pb-3">
        <MobileCategoryChips places={destinations} />
      </div>
      {isLoading ? (
        <PlaceListSkeleton className="px-4 pb-8" />
      ) : filtered.length === 0 ? (
        <p className="mx-4 rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-border">
          No places match.
        </p>
      ) : (
        <div className="px-4 pb-8">
          <ul className="space-y-2.5">
            {pageItems.map((d) => (
              <li key={d.id}>
                <PlaceRow d={d} />
              </li>
            ))}
          </ul>
          {pager}
        </div>
      )}
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}

/** Page numbers with gaps: 1 … 4 5 6 … 12. */
function pageList(page: number, count: number): (number | "gap")[] {
  const wanted = new Set([1, count, page - 1, page, page + 1].filter((n) => n >= 1 && n <= count));
  const sorted = [...wanted].sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

function Pager({
  page,
  pageCount,
  total,
  onChange,
}: {
  page: number;
  pageCount: number;
  total: number;
  onChange: (page: number) => void;
}) {
  if (pageCount <= 1) return null;
  const from = (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);
  const btn =
    "grid h-9 min-w-9 place-items-center rounded-full border border-border bg-card px-3 text-sm font-semibold transition hover:bg-secondary disabled:pointer-events-none disabled:opacity-40";

  return (
    <nav
      aria-label="Pages"
      className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-between"
    >
      <p className="text-sm text-muted-foreground">
        Showing {from}–{to} of {total} places
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className={btn}
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pageList(page, pageCount).map((n, i) =>
          n === "gap" ? (
            <span key={`gap-${i}`} className="px-1 text-muted-foreground" aria-hidden>
              …
            </span>
          ) : (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              aria-current={n === page ? "page" : undefined}
              aria-label={`Page ${n}`}
              className={
                n === page
                  ? `${btn} border-primary bg-primary text-primary-foreground hover:bg-primary`
                  : btn
              }
            >
              {n}
            </button>
          ),
        )}
        <button
          type="button"
          className={btn}
          onClick={() => onChange(page + 1)}
          disabled={page === pageCount}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
