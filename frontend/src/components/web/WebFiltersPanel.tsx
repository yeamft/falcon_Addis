import { useMemo } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { type Destination, filterDestinations, quickCategories } from "@/lib/mock-data";
import { SPEND_BANDS } from "@/lib/pricing";

/** Categories that make sense for places (events have their own page). */
const PLACE_CATEGORY_IDS = [
  "restaurants",
  "coffee",
  "hotels",
  "attractions",
  "parks",
  "markets",
  "pools",
  "fun",
  "nightlife",
] as const;

const TOGGLES = [
  { key: "openNow", label: "Open now" },
  { key: "recentlyVerified", label: "Scout verified" },
] as const;

const sectionLabel = "mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--web-muted)]";

/**
 * Sidebar filters for the places page. `places` is the unfiltered list, so the category and
 * area counts are real.
 */
export function WebFiltersPanel({
  places,
  resultCount,
}: {
  places: Destination[];
  resultCount: number;
}) {
  const { discover, setDiscover } = useAppStore();

  // Every filter except the one being counted, so each count says what you'd get by picking it.
  const base = useMemo(
    () => ({
      query: discover.query,
      quickCategory: discover.quickCategory,
      neighborhood: discover.neighborhood,
      priceLevel: discover.priceLevel,
      openNow: discover.openNow,
      recentlyVerified: discover.recentlyVerified,
    }),
    [discover],
  );

  const categoryPool = useMemo(
    () => filterDestinations(places, { ...base, quickCategory: null }),
    [places, base],
  );
  const categoryTotal = categoryPool.length;
  const categories = useMemo(() => {
    const pool = categoryPool;
    return PLACE_CATEGORY_IDS.map((id) => {
      const c = quickCategories.find((q) => q.id === id)!;
      return { id, label: c.label, count: filterDestinations(pool, { quickCategory: id }).length };
    }).filter((c) => c.count > 0 || c.id === discover.quickCategory);
  }, [categoryPool, discover.quickCategory]);

  const areaPool = useMemo(
    () => filterDestinations(places, { ...base, neighborhood: null }),
    [places, base],
  );
  const areas = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of places) counts.set(p.neighborhood, 0);
    for (const p of areaPool) counts.set(p.neighborhood, (counts.get(p.neighborhood) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [places, areaPool]);

  const pricePool = useMemo(
    () => filterDestinations(places, { ...base, priceLevel: null }),
    [places, base],
  );
  const priceOptions = useMemo(
    () => [
      { level: null, label: "Any price", count: pricePool.length },
      ...SPEND_BANDS.map((b) => ({
        level: b.band,
        label: b.label,
        count: filterDestinations(pricePool, { priceLevel: b.band }).length,
      })),
    ],
    [pricePool],
  );

  const active =
    Boolean(discover.query) ||
    Boolean(discover.quickCategory) ||
    Boolean(discover.neighborhood) ||
    discover.priceLevel !== null ||
    discover.openNow ||
    discover.recentlyVerified ||
    discover.cashOnly ||
    discover.chip !== "All" ||
    discover.vibe !== null;

  const clearAll = () =>
    setDiscover({
      query: "",
      quickCategory: null,
      neighborhood: null,
      priceLevel: null,
      openNow: false,
      recentlyVerified: false,
      cashOnly: false,
      chip: "All",
      vibe: null,
    });

  return (
    <aside
      aria-label="Filters"
      className="web-card no-scrollbar sticky top-[5.5rem] max-h-[calc(100vh-7rem)] space-y-6 overflow-y-auto overscroll-contain p-5 text-[var(--web-brown-dark)]"
    >
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Filters</h2>
          <p className="text-xs text-[var(--web-muted)]" aria-live="polite">
            {resultCount} {resultCount === 1 ? "place" : "places"}
          </p>
        </div>
        {active && (
          <button
            type="button"
            onClick={clearAll}
            className="text-xs font-semibold text-primary hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Category */}
      <div>
        <label htmlFor="filter-category" className={`block ${sectionLabel}`}>
          Category
        </label>
        <select
          id="filter-category"
          value={discover.quickCategory ?? ""}
          onChange={(e) => setDiscover({ quickCategory: e.target.value || null })}
          className="h-10 w-full rounded-xl border border-[var(--web-border)] bg-[var(--web-bg)] px-3 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15"
        >
          <option value="">All categories ({categoryTotal})</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label} ({c.count})
            </option>
          ))}
        </select>
      </div>

      {/* Area */}
      <div>
        <label htmlFor="filter-area" className={`block ${sectionLabel}`}>
          Area
        </label>
        <select
          id="filter-area"
          value={discover.neighborhood ?? ""}
          onChange={(e) => setDiscover({ neighborhood: e.target.value || null })}
          className="h-10 w-full rounded-xl border border-[var(--web-border)] bg-[var(--web-bg)] px-3 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15"
        >
          <option value="">All areas ({areaPool.length})</option>
          {areas.map(([name, count]) => (
            <option key={name} value={name}>
              {name} ({count})
            </option>
          ))}
        </select>
      </div>

      {/* Price */}
      <fieldset>
        <legend className={sectionLabel}>Typical spend per person</legend>
        <div className="space-y-1">
          {priceOptions.map(({ level, label, count }) => {
            const selected = discover.priceLevel === level;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={selected}
                onClick={() => setDiscover({ priceLevel: level })}
                disabled={!selected && count === 0}
                className={`flex h-9 w-full items-center justify-between rounded-lg px-3 text-sm transition disabled:opacity-40 ${
                  selected
                    ? "bg-primary text-primary-foreground"
                    : "text-[var(--web-brown-dark)] hover:bg-[var(--web-bg)]"
                }`}
              >
                <span className="font-medium">{label}</span>
                <span className={`text-xs ${selected ? "opacity-80" : "text-[var(--web-muted)]"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] leading-snug text-[var(--web-muted)]">
          From listed prices where we have them, otherwise our estimate. Hotels are priced per night
          and places without prices only show under “Any price”.
        </p>
      </fieldset>

      {/* Toggles */}
      <fieldset className="space-y-1">
        <legend className={sectionLabel}>Show only</legend>
        {TOGGLES.map(({ key, label }) => {
          const on = discover[key];
          return (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between gap-3 rounded-lg py-1.5 text-sm"
            >
              {label}
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={label}
                onClick={() => setDiscover({ [key]: !on })}
                className={`relative h-5 w-9 shrink-0 rounded-full transition ${
                  on ? "bg-primary" : "bg-[var(--web-border)]"
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-[#fff] shadow transition ${
                    on ? "translate-x-4" : ""
                  }`}
                />
              </button>
            </label>
          );
        })}
      </fieldset>
    </aside>
  );
}
