import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  Landmark,
  type LucideIcon,
  Route,
  Search,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlaceCard } from "@/components/PlaceCard";
import { PlaceRow } from "@/components/PlaceRow";
import { SignInButton } from "@/components/SignInButton";
import { useAppStore } from "@/hooks/use-app-store";
import { buildHomeShelves } from "@/lib/home-shelves";
import { filterDestinations } from "@/lib/mock-data";
import { GOOD_FOR, GOOD_FOR_LABEL } from "@/lib/visitor-info";
import { usePlacesCatalog } from "@/lib/places-catalog";
import { PlaceListSkeleton, ShelvesSkeleton } from "@/components/skeletons";

export function MobileDiscover() {
  const { user, discover, setDiscover } = useAppStore();
  const { destinations, events, isLoading } = usePlacesCatalog();

  const filteredDestinations = filterDestinations(destinations, {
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

  const browsing = Boolean(
    discover.query ||
    discover.quickCategory ||
    discover.neighborhood ||
    discover.priceLevel ||
    discover.openNow ||
    discover.recentlyVerified ||
    discover.cashOnly ||
    discover.vibe ||
    discover.goodFor,
  );
  const shelves = browsing ? [] : buildHomeShelves(destinations, events);
  const avatarInitial = (user?.name?.[0] ?? "G").toUpperCase();

  return (
    <AppShell>
      <header className="px-5 pt-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-display text-[28px] leading-tight font-bold">
            {user ? `Hi, ${user.name.split(" ")[0]}` : "Where to?"}
          </h1>
          {user ? (
            <Link
              to="/profile"
              aria-label="Your account"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
            >
              {avatarInitial}
            </Link>
          ) : (
            <SignInButton className="h-10" />
          )}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-secondary px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            type="search"
            value={discover.query}
            onChange={(e) => setDiscover({ query: e.target.value })}
            placeholder="Search places in Addis"
            aria-label="Search places"
            className="h-12 flex-1 bg-transparent text-[15px] outline-none"
          />
          {discover.query && (
            <button
              type="button"
              onClick={() => setDiscover({ query: "" })}
              aria-label="Clear search"
              className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div
          className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5"
          role="group"
          aria-label="Good for"
        >
          {GOOD_FOR.map((g) => {
            const on = discover.goodFor === g;
            return (
              <button
                key={g}
                type="button"
                aria-pressed={on}
                onClick={() => setDiscover({ goodFor: on ? null : g })}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  on ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                }`}
              >
                {GOOD_FOR_LABEL[g]}
              </button>
            );
          })}
        </div>
      </header>

      {browsing ? (
        <section className="mt-5 px-4 pb-6">
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="font-display text-lg font-bold">
              {filteredDestinations.length} {filteredDestinations.length === 1 ? "place" : "places"}
            </h2>
            <button
              type="button"
              onClick={() =>
                setDiscover({
                  query: "",
                  quickCategory: null,
                  neighborhood: null,
                  priceLevel: null,
                  openNow: false,
                  recentlyVerified: false,
                  cashOnly: false,
                  vibe: null,
                  goodFor: null,
                })
              }
              className="text-sm font-semibold text-primary"
            >
              Clear
            </button>
          </div>
          {isLoading ? (
            <PlaceListSkeleton />
          ) : filteredDestinations.length === 0 ? (
            <p className="rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-border">
              No places match.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {filteredDestinations.map((d) => (
                <li key={d.id}>
                  <PlaceRow d={d} />
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <>
          <nav aria-label="Shortcuts" className="mt-4 grid grid-cols-4 gap-2 px-4">
            {SHORTCUTS.map((s) => (
              <Link
                key={s.label}
                to={s.to}
                onClick={() =>
                  s.category && setDiscover({ quickCategory: s.category, chip: "All" })
                }
                className="flex flex-col items-center gap-1.5 rounded-2xl py-2 text-center text-xs font-semibold"
              >
                <span className={`grid h-14 w-14 place-items-center rounded-2xl ${s.tint}`}>
                  <s.icon className="h-6 w-6" />
                </span>
                {s.label}
              </Link>
            ))}
          </nav>

          {isLoading && <ShelvesSkeleton className="mt-6 px-4" />}
          {shelves.map((shelf) => (
            <Section
              key={shelf.id}
              title={shelf.title}
              seeAllTo={shelf.id === "events" ? "/events" : "/places"}
            >
              <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-4 pb-1">
                {shelf.items.map((d) => (
                  <div key={d.id} className="w-[72%] shrink-0 snap-start sm:w-[42%]">
                    <PlaceCard d={d} />
                  </div>
                ))}
              </div>
            </Section>
          ))}
        </>
      )}
    </AppShell>
  );
}

const SHORTCUTS: {
  label: string;
  to: "/places" | "/events" | "/trips/build";
  icon: LucideIcon;
  tint: string;
  category?: string;
}[] = [
  {
    label: "Eat & drink",
    to: "/places",
    icon: UtensilsCrossed,
    tint: "bg-primary/10 text-primary",
    category: "restaurants",
  },
  {
    label: "Things to do",
    to: "/places",
    icon: Landmark,
    tint: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    category: "attractions",
  },
  {
    label: "Events",
    to: "/events",
    icon: CalendarDays,
    tint: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  {
    label: "Plan a day",
    to: "/trips/build",
    icon: Route,
    tint: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  },
];

function Section({
  title,
  children,
  seeAllTo,
}: {
  title: string;
  children: React.ReactNode;
  seeAllTo?: string;
}) {
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-end justify-between px-5">
        <div>
          <h2 className="font-display text-lg font-bold">{title}</h2>
        </div>
        {seeAllTo && (
          <Link to={seeAllTo} className="text-xs font-semibold text-primary">
            See all
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
