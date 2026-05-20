import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Flame, Sparkles, MapPin } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PlaceCard } from "@/components/PlaceCard";
import { destinations, events, neighborhoods } from "@/lib/mock-data";
import { useMvpStore } from "@/hooks/use-mvp-store";

export const Route = createFileRoute("/")({
  component: Discover,
  head: () => ({
    meta: [
      { title: "Addis Compass — Discover Addis Ababa" },
      {
        name: "description",
        content:
          "Discover restaurants, cafés and events in Addis Ababa with landmark-based navigation and trusted local guidance.",
      },
    ],
  }),
});

function Discover() {
  const [query, setQuery] = useState("");
  const chips = ["All", "Restaurants", "Cafés", "Events", "Hidden gems", "Open now"];
  const { activeDiscoverChip, setDiscoverChip } = useMvpStore();

  const filteredDestinations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter((d) => {
      const matchesQuery =
        q.length === 0 ||
        [d.name, d.tagline, d.neighborhood, d.nearestLandmark, ...d.tags]
          .join(" ")
          .toLowerCase()
          .includes(q);
      if (!matchesQuery) return false;

      switch (activeDiscoverChip) {
        case "Restaurants":
          return d.type === "restaurant";
        case "Cafés":
          return d.type === "cafe";
        case "Hidden gems":
          return d.difficulty === "tricky";
        case "Open now":
          return d.isOpen;
        default:
          return true;
      }
    });
  }, [activeDiscoverChip, query]);

  const trending = filteredDestinations.slice(0, 4);
  const hidden = filteredDestinations.filter((d) => d.difficulty === "tricky");
  const tonight = events.slice(0, 2);

  return (
    <AppShell>
      {/* Header */}
      <header className="px-5 pb-3 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Selam 👋
            </p>
            <h1 className="font-display text-2xl font-bold">Where are you going?</h1>
          </div>
          <Link
            to="/profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
            aria-label="Profile"
          >
            <span className="text-sm font-semibold">A</span>
          </Link>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-secondary px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Bole, jazz, brunch…"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
      </header>

      {/* Quick chips */}
      <div className="no-scrollbar -mx-1 mt-2 flex gap-2 overflow-x-auto px-4 pb-1">
        {chips.map((c) => (
            <button
              key={c}
              onClick={() => setDiscoverChip(c)}
              className={`whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeDiscoverChip === c
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {c}
            </button>
        ))}
      </div>

      {/* Tonight */}
      <Section
        icon={<Flame className="h-4 w-4 text-primary" />}
        title="Happening tonight"
        subtitle="Live now in Addis"
      >
        <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-4 pb-1">
          {tonight.map((e) => (
            <div key={e.id} className="w-[78%] shrink-0 snap-start md:w-[45%] lg:w-[32%]">
              <PlaceCard d={e} large />
            </div>
          ))}
        </div>
      </Section>

      {/* Trending */}
      <Section
        icon={<Sparkles className="h-4 w-4 text-primary" />}
        title="Trending this week"
        subtitle="Scout-verified favorites"
      >
        <div className="grid grid-cols-2 gap-3 px-4 md:grid-cols-3 lg:grid-cols-4">
          {trending.map((d) => (
            <PlaceCard key={d.id} d={d} />
          ))}
        </div>
      </Section>

      {/* Neighborhoods */}
      <Section
        icon={<MapPin className="h-4 w-4 text-primary" />}
        title="Explore by neighborhood"
        subtitle="Each has its own personality"
      >
        <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-4 pb-1">
          {neighborhoods.map((n) => (
            <button
              key={n.name}
              className="w-40 shrink-0 rounded-2xl bg-card p-4 text-left shadow-sm ring-1 ring-border transition hover:shadow-md"
            >
              <p className="font-display text-base font-semibold">{n.name}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{n.vibe}</p>
              <p className="mt-3 text-xs font-medium text-primary">
                {n.count} places →
              </p>
            </button>
          ))}
        </div>
      </Section>

      {/* Hidden gems */}
      <Section
        icon={<Sparkles className="h-4 w-4 text-primary" />}
        title="Hidden gems"
        subtitle="Hard to find — we'll guide you in"
      >
        <div className="space-y-3 px-4 pb-6">
          {hidden.map((d) => (
            <Link
              key={d.id}
              to="/places/$id"
              params={{ id: d.id }}
              className="flex gap-3 rounded-2xl bg-card p-3 shadow-sm ring-1 ring-border"
            >
              <img
                src={d.image}
                alt={d.name}
                loading="lazy"
                className="h-20 w-20 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-semibold leading-tight">
                  {d.name}
                </p>
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  {d.tagline}
                </p>
                <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-warning/20 px-2 py-0.5 text-[10px] font-semibold text-warning-foreground">
                  Tricky to find · we'll guide you
                </div>
              </div>
            </Link>
          ))}
        </div>
      </Section>
    </AppShell>
  );
}

function Section({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-end justify-between px-5">
        <div>
          <div className="flex items-center gap-2">
            {icon}
            <h2 className="font-display text-lg font-bold">{title}</h2>
          </div>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <button className="text-xs font-semibold text-primary">See all</button>
      </div>
      {children}
    </section>
  );
}
