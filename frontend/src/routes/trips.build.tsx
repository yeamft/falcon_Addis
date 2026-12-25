import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type DragEvent, type KeyboardEvent, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Coffee,
  GripVertical,
  Heart,
  Landmark,
  LayoutGrid,
  MapPin,
  Minus,
  Mountain,
  Plus,
  Search,
  SlidersHorizontal,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { TripRouteMap } from "@/components/TripRouteMap";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ResponsiveLayout, WebPageShell } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import type { DestinationType } from "@/lib/categories";
import type { Destination } from "@/lib/mock-data";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { formatEtb, formatRange } from "@/lib/pricing";
import { estimateStop, estimateTrip, withCostDefaults, type StopCost } from "@/lib/trip-cost";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import { LazyImage } from "@/components/ui/lazy-image";
import { PlaceListSkeleton } from "@/components/skeletons";
import { SignInToPlan } from "@/components/SignInToPlan";

export const Route = createFileRoute("/trips/build")({
  component: BuildTripPage,
  head: () => ({ meta: [{ title: `Plan your day — ${BRAND}` }] }),
});

const DAY_TYPES: { id: string; label: string; icon: LucideIcon; types?: DestinationType[] }[] = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "coffee", label: "Coffee", icon: Coffee, types: ["cafe"] },
  { id: "food", label: "Food", icon: UtensilsCrossed, types: ["restaurant", "cafe"] },
  { id: "culture", label: "Culture", icon: Landmark, types: ["museum", "attraction", "market"] },
  { id: "outdoors", label: "Outdoors", icon: Mountain, types: ["park", "pool", "resort"] },
  {
    id: "date",
    label: "Date night",
    icon: Heart,
    types: ["restaurant", "entertainment", "cafe"],
  },
];

const MAX_PEOPLE = 12;
/** Places per page in "Pick your stops": four rows of two on wide screens. */
const PAGE_SIZE = 8;

function BuildTripPage() {
  const { createTrip, user } = useAppStore();
  const { allItems, isLoading } = usePlacesCatalog();
  const navigate = useNavigate();

  const [dayType, setDayType] = useState("all");
  const [people, setPeople] = useState(2);
  const [budget, setBudget] = useState(3000);
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("");
  const [fastingOnly, setFastingOnly] = useState(false);
  const [fitsBudgetOnly, setFitsBudgetOnly] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  // The page is tied to the filters it was chosen under, so changing a filter starts at page 1.
  const [paging, setPaging] = useState({ key: "", page: 0 });

  const settings = withCostDefaults({ adults: people, children: 0 });
  const day = DAY_TYPES.find((d) => d.id === dayType) ?? DAY_TYPES[0];
  const places = allItems.filter((d) => d.type !== "event");
  const byId = new Map(places.map((d) => [d.id, d]));

  const ofDayType = places.filter((d) => !day.types || day.types.includes(d.type));
  const areas = [...new Set(ofDayType.map((d) => d.neighborhood).filter(Boolean))].sort();
  const q = query.trim().toLowerCase();
  const choices = ofDayType
    .filter((d) => !area || d.neighborhood === area)
    .filter(
      (d) => !q || d.name.toLowerCase().includes(q) || d.neighborhood.toLowerCase().includes(q),
    )
    .filter((d) => !fastingOnly || d.type !== "restaurant" || d.tags.includes("fasting-friendly"))
    .map((d) => ({ place: d, cost: estimateStop(d, settings) }))
    .filter(
      ({ place, cost }) => !fitsBudgetOnly || selected.includes(place.id) || cost.min <= budget,
    )
    .sort((a, b) => b.place.reviewCount - a.place.reviewCount);
  const filterCount = Number(fastingOnly) + Number(fitsBudgetOnly);

  // People and budget change which places fit only when the budget filter is on.
  const filterKey = [dayType, area, q, fastingOnly, fitsBudgetOnly && `${people}:${budget}`].join(
    "|",
  );
  const pageCount = Math.max(1, Math.ceil(choices.length / PAGE_SIZE));
  const page = paging.key === filterKey ? Math.min(paging.page, pageCount - 1) : 0;
  const pageChoices = choices.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const goToPage = (next: number) => {
    setPaging({ key: filterKey, page: next });
    document.getElementById("pick-stops")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const chosen = selected.map((id) => byId.get(id)).filter((d): d is Destination => Boolean(d));
  const cost = chosen.length ? estimateTrip(chosen, settings) : null;
  const spent = cost ? Math.round(cost.total.max) : 0;
  const left = budget - spent;
  const usedPct = budget > 0 ? Math.round((spent / budget) * 100) : spent > 0 ? 100 : 0;

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const move = (from: number, to: number) =>
    setSelected((s) => {
      if (to < 0 || to >= s.length || from === to) return s;
      const next = [...s];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });

  const reset = () => setSelected([]);

  const save = async () => {
    if (chosen.length === 0) {
      toast.error("Add at least one place to your day");
      return;
    }
    setSaving(true);
    try {
      const id = await createTrip({
        title: dayType === "all" ? "My day out" : `${day.label} day`,
        stops: chosen.map((d, order) => ({ placeId: d.id, order })),
        budget,
        costSettings: { adults: people, children: 0 },
      });
      toast.success("Trip saved to your dashboard", {
        action: {
          label: "My trips",
          onClick: () => void navigate({ to: "/dashboard", hash: "trips" }),
        },
      });
      void navigate({ to: "/trips/$id", params: { id } });
    } catch (error) {
      toast.error(
        `Couldn't save your trip: ${error instanceof Error ? error.message : "Please try again"}`,
      );
    } finally {
      setSaving(false);
    }
  };

  /* ------------------------------ steps ------------------------------ */

  const stepDayType = (
    <Step n={1} title="What kind of day?">
      <div className="flex flex-wrap gap-2">
        {DAY_TYPES.map((d) => {
          const on = d.id === dayType;
          return (
            <button
              key={d.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setDayType(d.id);
                setArea("");
              }}
              className={cn(
                "inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors",
                on
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-primary/30 bg-primary/10 text-primary hover:bg-primary/15",
              )}
            >
              <d.icon className="h-4 w-4" />
              {d.label}
            </button>
          );
        })}
      </div>
    </Step>
  );

  const stepGroup = (
    <Step n={2} title="People & budget">
      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
        <div className="inline-flex h-11 items-center rounded-xl border border-border bg-background">
          <button
            type="button"
            aria-label="Fewer people"
            disabled={people <= 1}
            onClick={() => setPeople((p) => p - 1)}
            className="grid h-11 w-11 place-items-center rounded-l-xl hover:bg-secondary disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span
            className="min-w-20 text-center text-sm font-semibold tabular-nums"
            aria-live="polite"
          >
            {people} {people === 1 ? "person" : "people"}
          </span>
          <button
            type="button"
            aria-label="More people"
            disabled={people >= MAX_PEOPLE}
            onClick={() => setPeople((p) => p + 1)}
            className="grid h-11 w-11 place-items-center rounded-r-xl hover:bg-secondary disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <span className="hidden h-8 w-px bg-border sm:block" aria-hidden />
        <label className="relative">
          <span className="sr-only">Total budget in ETB</span>
          <input
            type="text"
            inputMode="numeric"
            value={budget.toLocaleString("en-US")}
            onChange={(e) =>
              setBudget(Math.min(10_000_000, Number(e.target.value.replace(/\D/g, "")) || 0))
            }
            className="h-11 w-44 rounded-xl border border-border bg-background pr-14 pl-4 text-base font-semibold tabular-nums outline-none focus:ring-2 focus:ring-primary/40"
          />
          <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm font-semibold text-muted-foreground">
            ETB
          </span>
        </label>
        <span className="text-sm text-muted-foreground">Total for {people}</span>
      </div>
    </Step>
  );

  const filters = (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters{filterCount > 0 && ` (${filterCount})`}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 space-y-3">
        <FilterToggle checked={fitsBudgetOnly} onChange={setFitsBudgetOnly}>
          Only places within my budget
        </FilterToggle>
        <FilterToggle checked={fastingOnly} onChange={setFastingOnly}>
          Only restaurants with fasting food (ጾም)
        </FilterToggle>
      </PopoverContent>
    </Popover>
  );

  const stepPlaces = (
    <Step id="pick-stops" n={3} title="Pick your stops" action={filters}>
      <div className="mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <label className="relative">
          <span className="sr-only">Search by place or area</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by place or area"
            className="h-11 w-full rounded-xl border border-border bg-background pr-4 pl-10 text-sm outline-none focus:ring-2 focus:ring-primary/40"
          />
        </label>
        <label className="relative">
          <span className="sr-only">Area</span>
          <select
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="h-11 w-full appearance-none rounded-xl border border-border bg-background pr-10 pl-4 text-sm outline-none focus:ring-2 focus:ring-primary/40"
          >
            <option value="">All areas</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </label>
      </div>

      {isLoading ? (
        <PlaceListSkeleton count={4} className="grid gap-3 space-y-0 md:grid-cols-2" />
      ) : choices.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          No places match. Try another kind of day, area or filter.
        </p>
      ) : (
        // Phones and narrow columns: the price goes under the name, so long names stay readable.
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {pageChoices.map(({ place: d, cost: stopCost }) => {
            const on = selected.includes(d.id);
            const overBudget = !on && stopCost.min > budget;
            return (
              <li key={d.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`${on ? "Remove" : "Add"} ${d.name}`}
                  onClick={() => toggle(d.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border bg-background p-2 text-left transition-colors",
                    on
                      ? "border-primary ring-1 ring-primary"
                      : "border-border hover:border-primary/50",
                  )}
                >
                  <LazyImage
                    src={d.image}
                    alt=""
                    className="h-[4.5rem] w-20 shrink-0 rounded-xl object-cover xl:w-24"
                  />
                  <span className="min-w-0 flex-1 xl:flex xl:items-center xl:gap-3">
                    <span className="block min-w-0 xl:flex-1">
                      <span className="line-clamp-2 leading-snug font-semibold break-words xl:block xl:truncate">
                        {d.name}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{d.neighborhood}</span>
                      </span>
                    </span>
                    <span className="mt-1 flex flex-wrap items-baseline gap-x-1.5 xl:mt-0 xl:block xl:shrink-0 xl:border-l xl:border-border xl:pl-3">
                      <span
                        className={cn(
                          "text-sm font-semibold tabular-nums xl:block",
                          overBudget && "text-red-600",
                        )}
                      >
                        {cardPrice(stopCost)}
                      </span>
                      <span className="text-xs text-muted-foreground xl:block">
                        {overBudget ? "over budget" : stopCost.max === 0 ? "" : `for ${people}`}
                      </span>
                    </span>
                  </span>
                  <span
                    className={cn(
                      "grid h-8 w-8 shrink-0 place-items-center rounded-full",
                      on
                        ? "bg-primary text-primary-foreground"
                        : "border-2 border-muted-foreground/40 text-muted-foreground",
                    )}
                    aria-hidden
                  >
                    {on ? (
                      <Check className="h-4 w-4" strokeWidth={3} />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {choices.length > PAGE_SIZE && (
        <Pagination
          page={page}
          pageCount={pageCount}
          from={page * PAGE_SIZE + 1}
          to={page * PAGE_SIZE + pageChoices.length}
          total={choices.length}
          onPage={goToPage}
        />
      )}
    </Step>
  );

  /* ------------------------------ summary ------------------------------ */

  const onDragOver = (e: DragEvent, to: number) => {
    e.preventDefault();
    if (dragFrom === null || dragFrom === to) return;
    move(dragFrom, to);
    setDragFrom(to);
  };

  const onHandleKey = (e: KeyboardEvent, i: number) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      move(i, e.key === "ArrowUp" ? i - 1 : i + 1);
    }
  };

  const summary = (
    <aside id="trip-summary" className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Your day</h2>
          <p className="text-sm text-muted-foreground">
            {chosen.length} {chosen.length === 1 ? "stop" : "stops"}
          </p>
        </div>
        {chosen.length > 0 && (
          <button
            type="button"
            onClick={reset}
            className="text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            Reset
          </button>
        )}
      </div>

      <div className="mt-4">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-display text-3xl font-bold tabular-nums">
            {cost ? formatRange(cost.total) : formatEtb(0)}
          </span>
          <span className="text-sm text-muted-foreground">of {formatEtb(budget)}</span>
        </p>
        <div className="mt-3 flex items-center gap-3">
          <div
            className="h-2 flex-1 overflow-hidden rounded-full bg-secondary"
            role="meter"
            aria-label="Share of budget used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, usedPct)}
          >
            <div
              className={cn(
                "h-full rounded-full transition-all",
                left < 0 ? "bg-red-600" : "bg-primary",
              )}
              style={{ width: `${Math.min(100, usedPct)}%` }}
            />
          </div>
          <span className="w-10 text-right text-sm tabular-nums text-muted-foreground">
            {usedPct}%
          </span>
        </div>
        <p
          className={cn(
            "mt-2 text-sm font-semibold",
            left < 0 ? "text-red-600" : "text-emerald-600 dark:text-emerald-400",
          )}
        >
          {left < 0 ? `Over budget by up to ${formatEtb(-left)}` : `${formatEtb(left)} left`}
        </p>
      </div>

      {chosen.length > 0 ? (
        <>
          <TripRouteMap
            stops={chosen}
            className="relative z-0 mt-4 h-44 overflow-hidden rounded-xl border border-border"
          />
          <ol className="mt-4 space-y-2">
            {chosen.map((d, i) => {
              const stopCost = cost?.stops[i];
              return (
                <li
                  key={d.id}
                  draggable
                  onDragStart={() => setDragFrom(i)}
                  onDragOver={(e) => onDragOver(e, i)}
                  onDragEnd={() => setDragFrom(null)}
                  className={cn(
                    "flex items-center gap-2 transition-opacity",
                    dragFrom === i && "opacity-50",
                  )}
                >
                  <button
                    type="button"
                    aria-label={`Move ${d.name}. Use the up and down arrow keys.`}
                    onKeyDown={(e) => onHandleKey(e, i)}
                    className="cursor-grab rounded text-muted-foreground hover:text-foreground active:cursor-grabbing"
                  >
                    <GripVertical className="h-4 w-4" />
                  </button>
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-border bg-background p-2">
                    <LazyImage
                      src={d.image}
                      alt=""
                      className="h-11 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <span className="min-w-0 flex-1 md:flex md:items-center md:gap-3">
                      <span className="block min-w-0 md:flex-1">
                        <span className="line-clamp-2 text-sm font-semibold break-words md:block md:truncate">
                          {d.name}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{d.neighborhood}</span>
                        </span>
                      </span>
                      {stopCost && (
                        <span className="block text-sm font-semibold tabular-nums md:shrink-0">
                          {stopCost.max === 0 ? "Free" : formatRange(stopCost)}
                        </span>
                      )}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove ${d.name}`}
                      onClick={() => toggle(d.id)}
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
          Tap places in the list to add them to your day.
        </p>
      )}

      {cost && (
        <div className="mt-5 border-t border-border pt-4">
          <p className="font-display text-xl font-bold tabular-nums">
            {formatRange(cost.perPerson)}{" "}
            <span className="font-sans text-base font-semibold">per person</span>
          </p>
          <p className="text-sm text-muted-foreground">Transport excluded</p>
          {cost.transport.legs.length > 0 && (
            <p className="mt-2 text-xs text-muted-foreground">
              The total includes about {formatRange(cost.transport)} for rides between stops.
            </p>
          )}
          {cost.hasUncertainPrices && (
            <p className="mt-1 text-xs text-muted-foreground">Some prices are estimates.</p>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => void save()}
        disabled={saving || chosen.length === 0}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-base font-bold text-primary-foreground transition hover:brightness-110 disabled:opacity-50"
      >
        {chosen.length === 0 ? "Add a place to continue" : saving ? "Saving…" : "Save trip"}
        {chosen.length > 0 && !saving && <ArrowRight className="h-5 w-5" />}
      </button>
    </aside>
  );

  const heading = (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <h2 className="font-display text-3xl font-bold sm:text-4xl">Plan your day</h2>
      <span className="inline-flex items-center gap-1 text-muted-foreground">
        <MapPin className="h-4 w-4 text-primary" />
        Addis Ababa
      </span>
    </div>
  );

  const web = (
    <WebPageShell
      title="Plan your day"
      breadcrumb={[{ label: "Trips", to: "/trips" }, { label: "Plan a day" }]}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="space-y-4">
          {heading}
          {stepDayType}
          {stepGroup}
          {stepPlaces}
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">{summary}</div>
      </div>
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <header className="px-4 pt-6">{heading}</header>
      <div className="space-y-4 px-4 pt-4 pb-6">
        {stepDayType}
        {stepGroup}
        {stepPlaces}
        {summary}
      </div>
      {chosen.length > 0 && (
        // Sits just above the sticky bottom nav (about 65px tall) so the total stays in view.
        <div className="sticky bottom-[calc(65px+env(safe-area-inset-bottom))] z-30 border-t border-border bg-background/95 px-4 py-3 backdrop-blur">
          <a href="#trip-summary" className="flex items-center justify-between gap-3">
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">
                {chosen.length} {chosen.length === 1 ? "stop" : "stops"} · {usedPct}% of budget
              </span>
              <span className={cn("block font-bold tabular-nums", left < 0 && "text-red-600")}>
                {cost ? formatRange(cost.total) : formatEtb(0)}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">
              Review <ArrowRight className="h-4 w-4" />
            </span>
          </a>
        </div>
      )}
    </AppShell>
  );

  if (!user) {
    // Trips are saved to an account (and listed in its dashboard), so planning needs one.
    const gate = <SignInToPlan redirect="/trips/build" />;
    return (
      <ResponsiveLayout
        web={
          <WebPageShell
            title="Plan your day"
            breadcrumb={[{ label: "Trips", to: "/trips" }, { label: "Plan a day" }]}
          >
            <div className="mx-auto max-w-lg py-8">{gate}</div>
          </WebPageShell>
        }
        mobile={
          <AppShell>
            <div className="px-4 pt-10 pb-6">{gate}</div>
          </AppShell>
        }
      />
    );
  }

  return <ResponsiveLayout web={web} mobile={mobile} />;
}

/** "Free", "≈ 400 ETB" for a level-based guess, or "400 ETB" (the lowest price). */
function cardPrice(cost: StopCost): string {
  if (cost.max === 0) return "Free";
  return `${cost.basis === "estimate" ? "≈ " : ""}${formatEtb(cost.min)}`;
}

function Step({
  id,
  n,
  title,
  action,
  children,
}: {
  id?: string;
  n: number;
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
          {n}
        </span>
        <h2 className="font-display text-xl font-bold">{title}</h2>
        {action && <div className="ml-auto">{action}</div>}
      </div>
      {children}
    </section>
  );
}

function FilterToggle({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
      />
      {children}
    </label>
  );
}

/** Page numbers to show: first, last, and the current page with its neighbours; null is a gap. */
function pageList(page: number, pageCount: number): (number | null)[] {
  const keep = new Set([0, pageCount - 1, page - 1, page, page + 1]);
  const pages: (number | null)[] = [];
  for (let i = 0; i < pageCount; i++) {
    if (keep.has(i)) pages.push(i);
    else if (pages[pages.length - 1] !== null) pages.push(null);
  }
  return pages;
}

function Pagination({
  page,
  pageCount,
  from,
  to,
  total,
  onPage,
}: {
  page: number;
  pageCount: number;
  from: number;
  to: number;
  total: number;
  onPage: (page: number) => void;
}) {
  const btn =
    "grid h-9 min-w-9 place-items-center rounded-lg px-1 text-sm font-semibold tabular-nums transition-colors disabled:opacity-40 sm:px-2";
  const pages = pageList(page, pageCount);
  // On phones a full row doesn't fit, so the pages next to a "…" are left to it.
  const spare = (p: number, i: number) =>
    Math.abs(p - page) === 1 && (pages[i - 1] === null || pages[i + 1] === null);
  return (
    <nav
      aria-label="Places pages"
      className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"
    >
      <p className="text-sm text-muted-foreground tabular-nums">
        {from}–{to} of {total} places
      </p>
      <div className="flex items-center gap-0.5 sm:gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page === 0}
          onClick={() => onPage(page - 1)}
          className={cn(btn, "hover:bg-secondary")}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((p, i) =>
          p === null ? (
            <span key={`gap-${i}`} className="px-1 text-muted-foreground" aria-hidden>
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-label={`Page ${p + 1}`}
              aria-current={p === page ? "page" : undefined}
              onClick={() => onPage(p)}
              className={cn(
                btn,
                p === page ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
                spare(p, i) && "hidden sm:grid",
              )}
            >
              {p + 1}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pageCount - 1}
          onClick={() => onPage(page + 1)}
          className={cn(btn, "hover:bg-secondary")}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
