import { useMemo } from "react";
import { useAppStore } from "@/hooks/use-app-store";
import { type Destination, filterDestinations, quickCategories } from "@/lib/mock-data";

const IDS = ["restaurants", "coffee", "hotels", "attractions", "parks", "markets", "pools", "fun"] as const;

/** One horizontally scrolling row of category chips with real counts (empty ones hidden). */
export function MobileCategoryChips({ places }: { places: Destination[] }) {
  const { discover, setDiscover } = useAppStore();
  const chips = useMemo(
    () =>
      IDS.map((id) => ({
        id,
        label: quickCategories.find((q) => q.id === id)!.label,
        count: filterDestinations(places, { quickCategory: id }).length,
      })).filter((c) => c.count > 0),
    [places],
  );

  const chip = (id: string | null, label: string, count?: number) => {
    const selected = (discover.quickCategory ?? null) === id;
    return (
      <button
        key={id ?? "all"}
        type="button"
        aria-pressed={selected}
        onClick={() => setDiscover({ quickCategory: id })}
        className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition ${
          selected ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
        }`}
      >
        {label}
        {count !== undefined && (
          <span className={selected ? "opacity-80" : "text-muted-foreground"}>{count}</span>
        )}
      </button>
    );
  };

  return (
    <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
      {chip(null, "All")}
      {chips.map((c) => chip(c.id, c.label, c.count))}
    </div>
  );
}
