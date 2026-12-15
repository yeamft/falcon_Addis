import { useMemo } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { type Destination, filterDestinations, quickCategories } from "@/lib/mock-data";

const PRICE_OPTIONS: { level: 1 | 2 | 3 | 4 | null; label: string; title: string }[] = [
  { level: null, label: "Any", title: "Any price" },
  { level: 1, label: "$", title: "Budget" },
  { level: 2, label: "$$", title: "Moderate" },
  { level: 3, label: "$$$", title: "Upscale" },
  { level: 4, label: "$$$$", title: "Premium" },
];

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
  { key: "cashOnly", label: "Cash-friendly" },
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

  const categories = useMemo(
    () =>
      PLACE_CATEGORY_IDS.map((id) => {
        const c = quickCategories.find((q) => q.id === id)!;
        return {
          id,
          label: c.label,
          count: filterDestinations(places, { quickCategory: id }).length,
        };
      }).filter((c) => c.count > 0),
    [places],
  );

  const areas = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of places) counts.set(p.neighborhood, (counts.get(p.neighborhood) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [places]);

  const active =
    Boolean(discover.query) ||
    Boolean(discover.quickCategory) ||
    Boolean(discover.neighborhood) ||
    discover.priceLevel !== null ||
    discover.openNow ||
    discover.recentlyVerified ||
    discover.cashOnly;

  const clearAll = () =>
    setDiscover({
      query: "",
      quickCategory: null,
      neighborhood: null,
      priceLevel: null,
      openNow: false,
      recentlyVerified: false,
      cashOnly: false,
    });

  return (
    <aside
      aria-label="Filters"
      className="web-card sticky top-[5.5rem] space-y-6 p-5 text-[var(--web-brown-dark)]"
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
      <fieldset>
        <legend className={sectionLabel}>Category</legend>
        <div className="flex flex-wrap gap-1.5">
          <Chip
            label="All"
            selected={!discover.quickCategory}
            onClick={() => setDiscover({ quickCategory: null })}
          />
          {categories.map((c) => (
            <Chip
              key={c.id}
              label={c.label}
              count={c.count}
              selected={discover.quickCategory === c.id}
              onClick={() =>
                setDiscover({ quickCategory: discover.quickCategory === c.id ? null : c.id })
              }
            />
          ))}
        </div>
      </fieldset>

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
          <option value="">All areas ({places.length})</option>
          {areas.map(([name, count]) => (
            <option key={name} value={name}>
              {name} ({count})
            </option>
          ))}
        </select>
      </div>

      {/* Price */}
      <fieldset>
        <legend className={sectionLabel}>Price</legend>
        <div className="grid grid-cols-5 gap-1 rounded-xl bg-[var(--web-bg)] p-1 ring-1 ring-[var(--web-border)]">
          {PRICE_OPTIONS.map(({ level, label, title }) => {
            const selected = discover.priceLevel === level;
            return (
              <button
                key={label}
                type="button"
                title={title}
                aria-label={title}
                aria-pressed={selected}
                onClick={() => setDiscover({ priceLevel: level })}
                className={`h-8 rounded-lg text-xs font-semibold transition ${
                  selected
                    ? "bg-card text-[var(--web-brown-dark)] shadow-sm ring-1 ring-[var(--web-border)]"
                    : "text-[var(--web-muted)] hover:text-[var(--web-brown-dark)]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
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

function Chip({
  label,
  count,
  selected,
  onClick,
}: {
  label: string;
  count?: number;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
        selected
          ? "bg-primary text-primary-foreground"
          : "bg-[var(--web-bg)] text-[var(--web-brown-dark)] ring-1 ring-[var(--web-border)] hover:ring-primary/40"
      }`}
    >
      {label}
      {count !== undefined && (
        <span className={selected ? "opacity-80" : "text-[var(--web-muted)]"}>{count}</span>
      )}
    </button>
  );
}
