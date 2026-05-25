import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Map, MapPin, Navigation, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { WebHeroBackground } from "./WebHeroBackground";
import { WebHeroSearch } from "./WebHeroSearch";

function StatCard({
  value,
  label,
  icon: Icon,
}: {
  value: string;
  label: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="web-hero-stat-card">
      <p className="web-hero-stat-card__value">
        {Icon ? (
          <span className="inline-flex items-center gap-1">
            <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden />
            {value}
          </span>
        ) : (
          value
        )}
      </p>
      <p className="web-hero-stat-card__label">{label}</p>
    </div>
  );
}

export function WebHero({
  placesCount,
  query,
  onQueryChange,
  onSearch,
}: {
  placesCount: number;
  query: string;
  onQueryChange: (value: string) => void;
  onSearch: () => void;
}) {
  return (
    <section className="web-hero" aria-label="Welcome to TRIP Addis">
      <WebHeroBackground />
      <div className="web-hero-overlay" aria-hidden />

      <div className="web-container web-hero-inner">
        <div className="web-hero-badges">
          <Badge
            variant="secondary"
            className="border-white/25 bg-white/15 text-white backdrop-blur-sm"
          >
            <MapPin className="h-3.5 w-3.5" />
            Addis Ababa, Ethiopia
          </Badge>
          <Badge
            variant="secondary"
            className="border-white/25 bg-white/15 text-white backdrop-blur-sm"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
            Scout verified
          </Badge>
        </div>

        <div className="web-hero-grid">
          <div className="web-hero-col-copy">
            {/* <h1 className="web-hero-title">Discover Addis Ababa like a local</h1> */}
            {/* <p className="web-hero-lead">
              Trusted restaurants, cafés, and events — with landmark navigation when street names
              aren&apos;t enough.
            </p> */}
          </div>

          <div className="web-hero-col-search">
            <WebHeroSearch query={query} onQueryChange={onQueryChange} onSearch={onSearch} />
          </div>

          <div className="web-hero-col-meta">
            <div className="web-hero-stats">
              <StatCard value={`${placesCount}+`} label="Places listed" />
              <StatCard value="12" label="Neighborhoods" />
              <StatCard value="Guides" label="Landmark routes" icon={Navigation} />
            </div>
            <div className="web-hero-actions">
              <Button size="lg" className="shadow-md" asChild>
                <Link to="/places">
                  Explore places
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white/35 bg-white/10 text-white shadow-md hover:bg-white/20 hover:text-white"
                asChild
              >
                <Link to="/map">
                  <Map className="h-4 w-4" />
                  Open map
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
