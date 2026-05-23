import { neighborhoods } from "@/lib/mock-data";
import { useAppStore } from "@/hooks/use-app-store";
import { webPillClass } from "./layout";

const PRICE_OPTIONS = [
  { level: null as 1 | 2 | 3 | 4 | null, label: "Any price" },
  { level: 1, label: "$ Budget" },
  { level: 2, label: "$$ Moderate" },
  { level: 3, label: "$$$ Upscale" },
  { level: 4, label: "$$$$ Premium" },
];

export function WebFiltersPanel({ resultCount }: { resultCount: number }) {
  const { discover, setDiscover } = useAppStore();

  return (
    <div className="web-card sticky top-[5.5rem] space-y-6 p-5">
      <div>
        <p className="web-section-title">Filters</p>
        <p className="mt-1 text-xs text-[var(--web-muted)]">{resultCount} results</p>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--web-muted)]">Neighborhood</p>
        <div className="flex max-h-48 flex-col gap-1 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => setDiscover({ neighborhood: null })}
            className={`rounded-lg px-3 py-2 text-left text-sm transition ${
              !discover.neighborhood
                ? "bg-[var(--web-olive-muted)] font-semibold text-[var(--web-olive)]"
                : "text-[var(--web-brown-dark)] hover:bg-[var(--web-bg)]"
            }`}
          >
            All areas
          </button>
          {neighborhoods.map((n) => (
            <button
              key={n.name}
              type="button"
              onClick={() => setDiscover({ neighborhood: n.name })}
              className={`rounded-lg px-3 py-2 text-left text-sm transition ${
                discover.neighborhood === n.name
                  ? "bg-[var(--web-olive-muted)] font-semibold text-[var(--web-olive)]"
                  : "text-[var(--web-brown-dark)] hover:bg-[var(--web-bg)]"
              }`}
            >
              {n.name}
              <span className="ml-1 text-[var(--web-muted)]">({n.count})</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--web-muted)]">Price</p>
        <div className="flex flex-wrap gap-2">
          {PRICE_OPTIONS.map(({ level, label }) => (
            <button
              key={label}
              type="button"
              onClick={() => setDiscover({ priceLevel: level })}
              className={webPillClass(discover.priceLevel === level)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--web-muted)]">Quick filters</p>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--web-brown-dark)]">
            <input
              type="checkbox"
              checked={discover.openNow}
              onChange={(e) => setDiscover({ openNow: e.target.checked })}
              className="rounded border-[var(--web-border)] text-[var(--web-olive)]"
            />
            Open now
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--web-brown-dark)]">
            <input
              type="checkbox"
              checked={discover.recentlyVerified}
              onChange={(e) => setDiscover({ recentlyVerified: e.target.checked })}
              className="rounded border-[var(--web-border)] text-[var(--web-olive)]"
            />
            Scout verified
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-sm text-[var(--web-brown-dark)]">
            <input
              type="checkbox"
              checked={discover.cashOnly}
              onChange={(e) => setDiscover({ cashOnly: e.target.checked })}
              className="rounded border-[var(--web-border)] text-[var(--web-olive)]"
            />
            Cash-friendly
          </label>
        </div>
      </div>

      <button
        type="button"
        onClick={() =>
          setDiscover({
            neighborhood: null,
            priceLevel: null,
            openNow: false,
            recentlyVerified: false,
            cashOnly: false,
            quickCategory: null,
            query: "",
          })
        }
        className="web-btn-ghost w-full justify-center text-xs"
      >
        Clear all filters
      </button>
    </div>
  );
}
