import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  Check,
  Coffee,
  Landmark,
  MapPin,
  Minus,
  Moon,
  Plus,
  Sparkles,
  Trees,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ResponsiveLayout, WebPageShell } from "@/components/web/layout";
import { useAppStore } from "@/hooks/use-app-store";
import { TYPE_LABEL, type DestinationType } from "@/lib/categories";
import type { Destination } from "@/lib/mock-data";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { formatEtb, formatRange } from "@/lib/pricing";
import { estimateStop, estimateTrip, withCostDefaults } from "@/lib/trip-cost";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

export const Route = createFileRoute("/trips/build")({
  component: BuildTripPage,
  head: () => ({ meta: [{ title: `Plan a day — ${BRAND}` }] }),
});

const DAY_TYPES: { id: string; label: string; icon: LucideIcon; types?: DestinationType[] }[] = [
  { id: "any", label: "A bit of everything", icon: Sparkles },
  { id: "coffee", label: "Coffee", icon: Coffee, types: ["cafe"] },
  { id: "food", label: "Food", icon: UtensilsCrossed, types: ["restaurant", "cafe"] },
  {
    id: "culture",
    label: "Culture",
    icon: Landmark,
    types: ["museum", "attraction", "market"],
  },
  { id: "outdoors", label: "Outdoors", icon: Trees, types: ["park", "pool", "resort"] },
  { id: "night", label: "Night out", icon: Moon, types: ["entertainment", "restaurant"] },
];

const BUDGET_PRESETS = [500, 1000, 2000, 5000];

function BuildTripPage() {
  const { createTrip, user } = useAppStore();
  const { allItems } = usePlacesCatalog();
  const navigate = useNavigate();

  const [dayType, setDayType] = useState("any");
  const [people, setPeople] = useState(2);
  const [budget, setBudget] = useState(1500);
  const [fastingOnly, setFastingOnly] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const settings = withCostDefaults({ adults: people, children: 0 });
  const day = DAY_TYPES.find((d) => d.id === dayType) ?? DAY_TYPES[0];
  const places = allItems.filter((d) => d.type !== "event");
  const byId = new Map(places.map((d) => [d.id, d]));

  const choices = places
    .filter((d) => !day.types || day.types.includes(d.type))
    .filter((d) => !fastingOnly || d.type !== "restaurant" || d.tags.includes("fasting-friendly"))
    .sort((a, b) => b.reviewCount - a.reviewCount);

  const chosen = selected.map((id) => byId.get(id)).filter((d): d is Destination => Boolean(d));
  const cost = chosen.length ? estimateTrip(chosen, settings) : null;
  const overBy = cost ? Math.round(cost.total.max - budget) : 0;

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const save = async () => {
    if (chosen.length === 0) {
      toast.error("Add at least one place to your day");
      return;
    }
    setSaving(true);
    try {
      const id = await createTrip({
        title: dayType === "any" ? "My day out" : `${day.label} day`,
        stops: chosen.map((d, order) => ({ placeId: d.id, order })),
        budget,
        costSettings: { adults: people, children: 0 },
      });
      toast.success("Trip saved");
      void navigate({ to: "/trips/$id", params: { id } });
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
              onClick={() => setDayType(d.id)}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors",
                on
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-[var(--web-border)] bg-card hover:border-primary/50",
              )}
            >
              <d.icon className="h-4 w-4" />
              {d.label}
            </button>
          );
        })}
      </div>
      {(dayType === "any" || dayType === "food" || dayType === "night") && (
        <label className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--web-muted)]">
          <input
            type="checkbox"
            checked={fastingOnly}
            onChange={(e) => setFastingOnly(e.target.checked)}
            className="h-4 w-4 accent-[var(--primary)]"
          />
          Only restaurants with fasting food (ጾም)
        </label>
      )}
    </Step>
  );

  const stepGroup = (
    <Step n={2} title="Who's going, and what's the budget?">
      <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:gap-10">
        <div>
          <p className="mb-2 text-sm text-[var(--web-muted)]">People</p>
          <div className="inline-flex items-center rounded-full border border-[var(--web-border)] bg-card">
            <button
              type="button"
              aria-label="Fewer people"
              disabled={people <= 1}
              onClick={() => setPeople((p) => p - 1)}
              className="grid h-10 w-10 place-items-center rounded-full hover:bg-secondary disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center font-semibold tabular-nums" aria-live="polite">
              {people}
            </span>
            <button
              type="button"
              aria-label="More people"
              disabled={people >= 12}
              onClick={() => setPeople((p) => p + 1)}
              className="grid h-10 w-10 place-items-center rounded-full hover:bg-secondary disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div>
          <label htmlFor="budget" className="mb-2 block text-sm text-[var(--web-muted)]">
            Total budget for the group
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <input
                id="budget"
                type="number"
                inputMode="numeric"
                min={0}
                step={100}
                value={budget}
                onChange={(e) => setBudget(Math.max(0, Number(e.target.value) || 0))}
                className="h-10 w-32 rounded-full border border-[var(--web-border)] bg-card pr-12 pl-4 text-sm font-semibold tabular-nums outline-none focus:ring-2 focus:ring-primary/40"
              />
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-[var(--web-muted)]">
                ETB
              </span>
            </div>
            {BUDGET_PRESETS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBudget(b)}
                className={cn(
                  "h-10 rounded-full border px-3.5 text-sm tabular-nums transition-colors",
                  budget === b
                    ? "border-primary text-primary"
                    : "border-[var(--web-border)] bg-card hover:border-primary/50",
                )}
              >
                {b.toLocaleString("en-US")}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Step>
  );

  const stepPlaces = (
    <Step n={3} title="Pick your stops" hint={`${choices.length} places · tap to add`}>
      {choices.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[var(--web-border)] p-6 text-center text-sm text-[var(--web-muted)]">
          No places match. Try another kind of day.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {choices.map((d) => {
            const index = selected.indexOf(d.id);
            const on = index !== -1;
            const stopCost = estimateStop(d, settings);
            const tooExpensive = !on && stopCost.min > budget;
            return (
              <li key={d.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(d.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border bg-card p-2.5 text-left transition-colors",
                    on
                      ? "border-primary ring-1 ring-primary"
                      : "border-[var(--web-border)] hover:border-primary/50",
                  )}
                >
                  <img
                    src={d.image}
                    alt=""
                    loading="lazy"
                    className="h-16 w-16 shrink-0 rounded-xl object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{d.name}</span>
                    <span className="block truncate text-xs text-[var(--web-muted)]">
                      {TYPE_LABEL[d.type]} · {d.neighborhood}
                    </span>
                    <span
                      className={cn(
                        "mt-1 block text-xs font-medium",
                        tooExpensive ? "text-red-700" : "text-[var(--web-brown-dark)]",
                      )}
                    >
                      {stopCost.max === 0
                        ? "Free"
                        : `${(d.prices?.length ?? 0) === 0 ? "About " : "From "}${formatEtb(stopCost.min)} for ${people}`}
                      {tooExpensive && " · over budget"}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold",
                      on ? "bg-primary text-primary-foreground" : "bg-secondary",
                    )}
                    aria-hidden
                  >
                    {on ? index + 1 : <Plus className="h-4 w-4" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Step>
  );

  /* ------------------------------ summary ------------------------------ */

  const summary = (
    <aside className="rounded-2xl border border-[var(--web-border)] bg-card p-5 shadow-sm">
      <h2 className="font-display text-lg font-bold">Your day</h2>
      {chosen.length === 0 ? (
        <p className="mt-2 text-sm text-[var(--web-muted)]">
          No stops yet.
        </p>
      ) : (
        <ol className="mt-3 space-y-2">
          {chosen.map((d, i) => (
            <li key={d.id} className="flex items-center gap-2 text-sm">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{d.name}</span>
                <span className="flex items-center gap-1 text-xs text-[var(--web-muted)]">
                  <MapPin className="h-3 w-3" /> {d.neighborhood}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${d.name}`}
                onClick={() => toggle(d.id)}
                className="grid h-7 w-7 place-items-center rounded-full text-[var(--web-muted)] hover:bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ol>
      )}

      {cost && (
        <div className="mt-5 border-t border-[var(--web-border)] pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-[var(--web-muted)]">
              Estimated cost for {people} {people === 1 ? "person" : "people"}
            </span>
            <span className="text-right font-display text-lg font-bold tabular-nums">
              {formatRange(cost.total)}
            </span>
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-secondary"
            role="meter"
            aria-label="Share of budget used"
            aria-valuemin={0}
            aria-valuemax={budget}
            aria-valuenow={Math.round(cost.total.max)}
          >
            <div
              className={cn("h-full rounded-full", overBy > 0 ? "bg-red-600" : "bg-emerald-600")}
              style={{ width: `${Math.min(100, budget ? (cost.total.max / budget) * 100 : 100)}%` }}
            />
          </div>
          <p
            className={cn(
              "mt-2 flex items-center gap-1.5 text-sm font-medium",
              overBy > 0 ? "text-red-700" : "text-emerald-700",
            )}
          >
            {overBy > 0 ? (
              <>
                Over your {formatEtb(budget)} budget by up to {formatEtb(overBy)}
              </>
            ) : (
              <>
                <Check className="h-4 w-4" /> Fits your {formatEtb(budget)} budget
              </>
            )}
          </p>
          <p className="mt-2 text-xs text-[var(--web-muted)]">
            Includes rides between stops.{cost.hasUncertainPrices && " Some prices are estimates."}
          </p>
        </div>
      )}

      {user ? (
        <button
          type="button"
          onClick={() => void save()}
          disabled={saving || chosen.length === 0}
          className="mt-5 w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-50"
        >
          {chosen.length === 0 ? "Add a place to continue" : saving ? "Saving…" : "Save this trip"}
        </button>
      ) : (
        <Link
          to="/login"
          className="mt-5 block w-full rounded-full bg-primary py-3 text-center text-sm font-semibold text-primary-foreground"
        >
          Sign in to save this trip
        </Link>
      )}
    </aside>
  );

  const web = (
    <WebPageShell title="Plan a day" breadcrumb={[{ label: "Trips", to: "/trips" }, { label: "Plan a day" }]}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-8">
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
      <header className="px-5 pt-6">
        <h1 className="font-display text-2xl font-bold">Plan a day</h1>
      </header>
      <div className="space-y-7 px-4 pt-5 pb-6">
        {stepDayType}
        {stepGroup}
        {stepPlaces}
        {summary}
      </div>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}

function Step({
  n,
  title,
  hint,
  children,
}: {
  n: number;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-baseline gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center self-center rounded-full bg-[var(--web-brown-dark)] text-xs font-bold text-[var(--web-bg)]">
          {n}
        </span>
        <h2 className="font-display text-lg font-bold">{title}</h2>
        {hint && <span className="ml-auto text-xs text-[var(--web-muted)]">{hint}</span>}
      </div>
      {children}
    </section>
  );
}
