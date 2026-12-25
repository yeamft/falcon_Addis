import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarX, LayoutGrid } from "lucide-react";
import type { Destination } from "@/lib/mock-data";
import { AppShell } from "@/components/AppShell";
import { FeaturedEventsCarousel } from "@/components/web/FeaturedEventsCarousel";
import { WebEventCard } from "@/components/web/WebEventCard";
import { ResponsiveLayout, WebPageShell, WebSectionHeader } from "@/components/web/layout";
import {
  EVENT_CATEGORIES,
  eventCategoryOf,
  isFreeEvent,
  isTonight,
  isWeekend,
  type EventCategoryId,
} from "@/lib/event-categories";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import { PlaceGridSkeleton } from "@/components/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/events")({
  component: EventsPage,
  head: () => ({
    meta: [{ title: `Events in Addis Ababa — ${BRAND}` }],
  }),
});

type When = "any" | "tonight" | "weekend";
const WHEN_OPTIONS: { id: When; label: string }[] = [
  { id: "any", label: "Any day" },
  { id: "tonight", label: "Tonight" },
  { id: "weekend", label: "This weekend" },
];

const DAY_ORDER = ["tonight", "mon", "tue", "wed", "thu", "fri", "sat", "sun"];
/** Tonight first, then Monday to Sunday; undated events last. */
function dayRank(e: Destination): number {
  const key = (e.eventDate ?? "").toLowerCase().slice(0, 3);
  const i = DAY_ORDER.findIndex((d) => d.startsWith(key) && key.length > 0);
  return i === -1 ? DAY_ORDER.length : i;
}

const countLabel = (n: number) => `${n} ${n === 1 ? "event" : "events"}`;

function EventsPage() {
  const { events, isLoading } = usePlacesCatalog();
  const [category, setCategory] = useState<EventCategoryId | "all">("all");
  const [when, setWhen] = useState<When>("any");
  const [freeOnly, setFreeOnly] = useState(false);

  const sorted = [...events].sort((a, b) => dayRank(a) - dayRank(b));
  // Events have no "featured" flag yet: lead with the soonest ones.
  const featured = sorted.slice(0, 5);

  // Only offer categories that have at least one event.
  const categories = EVENT_CATEGORIES.map((c) => ({
    ...c,
    count: events.filter((e) => eventCategoryOf(e) === c.id).length,
  })).filter((c) => c.count > 0);

  const shown = sorted.filter(
    (e) =>
      (category === "all" || eventCategoryOf(e) === category) &&
      (when === "any" || (when === "tonight" ? isTonight(e) : isWeekend(e))) &&
      (!freeOnly || isFreeEvent(e)),
  );

  const filtered = category !== "all" || when !== "any" || freeOnly;
  const sections = filtered
    ? [{ title: countLabel(shown.length), items: shown }]
    : [
        { title: "Tonight", items: shown.filter(isTonight) },
        { title: "This week", items: shown.filter((e) => !isTonight(e) && !isWeekend(e)) },
        { title: "This weekend", items: shown.filter(isWeekend) },
      ].filter((s) => s.items.length > 0);

  const reset = () => {
    setCategory("all");
    setWhen("any");
    setFreeOnly(false);
  };

  /* ------------------------------ filters ------------------------------ */

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors",
      active
        ? "border-[var(--web-brown-dark)] bg-[var(--web-brown-dark)] text-[var(--web-bg)]"
        : "border-[var(--web-border)] bg-card text-[var(--web-brown-dark)] hover:border-[var(--web-brown-dark)]/40",
    );

  const categoryChips = (
    <div
      role="group"
      aria-label="Event category"
      className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
    >
      <button
        type="button"
        aria-pressed={category === "all"}
        onClick={() => setCategory("all")}
        className={chip(category === "all")}
      >
        <LayoutGrid className="h-4 w-4" /> All
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={category === c.id}
          onClick={() => setCategory(category === c.id ? "all" : c.id)}
          className={chip(category === c.id)}
        >
          <c.icon className="h-4 w-4" /> {c.label}
          <span className="text-xs opacity-60">{c.count}</span>
        </button>
      ))}
    </div>
  );

  const secondaryFilters = (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <div
        role="radiogroup"
        aria-label="When"
        className="inline-flex rounded-full border border-[var(--web-border)] bg-card p-0.5"
      >
        {WHEN_OPTIONS.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={when === o.id}
            onClick={() => setWhen(o.id)}
            className={cn(
              "h-8 rounded-full px-3 text-xs font-semibold transition-colors",
              when === o.id
                ? "bg-primary text-primary-foreground"
                : "text-[var(--web-muted)] hover:text-[var(--web-brown-dark)]",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--web-brown-dark)]">
        <input
          type="checkbox"
          checked={freeOnly}
          onChange={(e) => setFreeOnly(e.target.checked)}
          className="h-4 w-4 accent-[var(--primary)]"
        />
        Free only
      </label>
      {filtered && (
        <button
          type="button"
          onClick={reset}
          className="text-sm font-medium text-[var(--web-olive)] hover:underline"
        >
          Clear filters
        </button>
      )}
    </div>
  );

  const results = isLoading ? (
    <PlaceGridSkeleton
      count={8}
      className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4"
    />
  ) : shown.length === 0 ? (
    <div className="mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--web-border)] px-6 py-14 text-center">
      <CalendarX className="h-8 w-8 text-[var(--web-muted)]" />
      <p className="font-semibold text-[var(--web-brown-dark)]">No events match these filters</p>
      <button type="button" onClick={reset} className="web-btn-primary !py-2 !text-sm">
        Show all events
      </button>
    </div>
  ) : (
    sections.map((s) => (
      <section key={s.title} className="mt-8">
        <WebSectionHeader title={s.title} />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {s.items.map((e) => (
            <WebEventCard key={e.id} event={e} />
          ))}
        </div>
      </section>
    ))
  );

  const web = (
    <WebPageShell title="Events">
      {isLoading ? (
        <Skeleton className="aspect-[21/9] min-h-[20rem] w-full rounded-2xl" />
      ) : (
        <FeaturedEventsCarousel events={featured} />
      )}
      <div className="mt-10">
        {categoryChips}
        {secondaryFilters}
      </div>
      {results}
    </WebPageShell>
  );

  const mobile = (
    <AppShell>
      <h1 className="sr-only">Events</h1>
      <div className="px-4 pt-4 pb-6">
        {isLoading ? (
          <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
        ) : (
          <FeaturedEventsCarousel events={featured} compact />
        )}
      </div>
      <div className="px-4">
        {categoryChips}
        {secondaryFilters}
      </div>
      <div className="px-4 pb-8">{results}</div>
    </AppShell>
  );

  return <ResponsiveLayout web={web} mobile={mobile} />;
}
