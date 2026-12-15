import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { CalendarDays, Landmark, Map, Search, UtensilsCrossed, Wallet } from "lucide-react";
import { WebHeroBackground } from "./WebHeroBackground";
import { BRAND } from "@/lib/brand";

type Shortcut = { label: string; icon: LucideIcon } & (
  | { category: string }
  | { to: "/events" | "/trips/build" | "/map" }
);

/** The main things people come to do, in plain words. */
const SHORTCUTS: Shortcut[] = [
  { label: "Eat & drink", icon: UtensilsCrossed, category: "restaurants" },
  { label: "Things to do", icon: Landmark, category: "attractions" },
  { label: "Events", icon: CalendarDays, to: "/events" },
  { label: "Plan a day on a budget", icon: Wallet, to: "/trips/build" },
  { label: "Map", icon: Map, to: "/map" },
];

const shortcutClass =
  "inline-flex h-10 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function WebHero({
  query,
  onQueryChange,
  onSearch,
  onPickCategory,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
  onPickCategory: (categoryId: string) => void;
}) {
  return (
    <section className="web-hero" aria-label={`Search ${BRAND}`}>
      <WebHeroBackground />
      <div className="web-hero-overlay" aria-hidden />

      <div className="web-container relative z-[2] flex w-full flex-col items-center pt-28 pb-14 text-center md:pt-32 md:pb-20">
        <h1 className="font-display text-4xl font-bold tracking-tight text-white md:text-5xl">
          Where to?
        </h1>
       

        <form
          role="search"
          className="mt-8 flex w-full max-w-2xl items-center gap-2 rounded-full bg-white p-1.5 shadow-2xl"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch();
          }}
        >
          <Search className="ml-3 h-5 w-5 shrink-0 text-neutral-400" aria-hidden />
          <input
            id="hero-search"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search a place, food or area e.g. coffee in Bole"
            aria-label="Search places and events"
            autoComplete="off"
            className="h-11 min-w-0 flex-1 bg-transparent text-base text-neutral-900 outline-none placeholder:text-neutral-400"
          />
          <button
            type="submit"
            className="h-11 shrink-0 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
          >
            Search
          </button>
        </form>

        <nav aria-label="Quick links" className="mt-6 flex flex-wrap justify-center gap-2">
          {SHORTCUTS.map((s) => {
            const content = (
              <>
                <s.icon className="h-4 w-4" aria-hidden />
                {s.label}
              </>
            );
            return "category" in s ? (
              <button
                key={s.label}
                type="button"
                onClick={() => onPickCategory(s.category)}
                className={shortcutClass}
              >
                {content}
              </button>
            ) : (
              <Link key={s.label} to={s.to} className={shortcutClass}>
                {content}
              </Link>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
