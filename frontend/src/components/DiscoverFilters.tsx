import { useI18n } from "@/i18n/context";
import type { DiscoverFilters } from "@/types/app";
import { SPEND_BANDS } from "@/lib/pricing";

const chips = ["All", "Restaurants", "Cafés", "Events", "Hidden gems", "Open now"] as const;

export function DiscoverFiltersBar({
  filters,
  onChange,
}: {
  filters: DiscoverFilters;
  onChange: (patch: Partial<DiscoverFilters>) => void;
}) {
  const { t } = useI18n();

  return (
    <div className="space-y-2 px-4">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {chips.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onChange({ chip: c })}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold ${
              filters.chip === c
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Toggle
          label={t("openNow")}
          on={filters.openNow}
          onToggle={() => onChange({ openNow: !filters.openNow })}
        />
        <Toggle
          label={t("filters.verified")}
          on={filters.recentlyVerified}
          onToggle={() => onChange({ recentlyVerified: !filters.recentlyVerified })}
        />
        <Toggle
          label={t("filters.cashOnly")}
          on={filters.cashOnly}
          onToggle={() => onChange({ cashOnly: !filters.cashOnly })}
        />
        {SPEND_BANDS.map(({ band: level, short }) => (
          <button
            key={level}
            type="button"
            onClick={() =>
              onChange({ priceLevel: filters.priceLevel === level ? null : level })
            }
            className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
              filters.priceLevel === level
                ? "bg-primary text-primary-foreground"
                : "bg-secondary"
            }`}
          >
            {short} ETB
          </button>
        ))}
        {(["quiet", "lively", "packed"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange({ vibe: filters.vibe === v ? null : v })}
            className={`rounded-full px-3 py-1 text-[10px] font-semibold capitalize ${
              filters.vibe === v ? "bg-accent text-accent-foreground" : "bg-secondary"
            }`}
          >
            {v}
          </button>
        ))}
        <button
          type="button"
          onClick={() =>
            onChange({ viewMode: filters.viewMode === "grid" ? "map" : "grid" })
          }
          className="rounded-full bg-primary/15 px-3 py-1 text-[10px] font-semibold text-primary"
        >
          {filters.viewMode === "grid" ? "Map view" : "Grid view"}
        </button>
      </div>
    </div>
  );
}

function Toggle({
  label,
  on,
  onToggle,
}: {
  label: string;
  on: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`rounded-full px-3 py-1 text-[10px] font-semibold ${
        on ? "bg-primary text-primary-foreground" : "bg-secondary"
      }`}
    >
      {label}
    </button>
  );
}
