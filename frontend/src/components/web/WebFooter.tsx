import { Link } from "@tanstack/react-router";
import { Compass, Mail, MapPin, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const exploreLinks = [
  { to: "/", label: "Discover" },
  { to: "/places", label: "Places" },
  { to: "/events", label: "Events" },
  { to: "/map", label: "Map" },
  { to: "/for-you", label: "For you" },
] as const;

const planLinks = [
  { to: "/trips", label: "My trips" },
  { to: "/trips/build", label: "Build a trip" },
  { to: "/scout", label: "Scout program" },
] as const;

const hostLinks = [
  { to: "/business-login", label: "Business login" },
  { to: "/business-register", label: "Register business" },
  { to: "/organizer-register", label: "Register organizer" },
  { to: "/organizer", label: "Organizer login" },
  { to: "/admin-login", label: "Admin login" },
] as const;

const accountLinks = [
  { to: "/profile", label: "Profile" },
  { to: "/settings", label: "Settings" },
] as const;

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: readonly { to: string; label: string }[];
}) {
  return (
    <nav aria-label={title}>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</p>
      <ul className="mt-3 space-y-1">
        {links.map(({ to, label }) => (
          <li key={to}>
            <Button variant="link" className="h-auto justify-start p-0 text-sm font-normal text-muted-foreground hover:text-foreground" asChild>
              <Link to={to}>{label}</Link>
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function WebFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t bg-muted/30">
      <div className="web-container py-12 lg:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.35fr)_repeat(4,minmax(0,1fr))] lg:gap-8">
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <Button variant="ghost" className="h-auto gap-2.5 px-0 hover:bg-transparent" asChild>
              <Link to="/">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                  <Compass className="h-5 w-5" strokeWidth={2.25} />
                </span>
                <span className="font-display text-lg font-bold tracking-tight">dsf</span>
                <Badge variant="secondary" className="font-normal">
                  Addis Ababa
                </Badge>
              </Link>
            </Button>

            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Scout-verified discovery and landmark navigation for Addis Ababa — built for how the city
              actually works.
            </p>

            <Badge variant="outline" className="gap-1 font-normal">
              <ShieldCheck className="h-3 w-3" />
              Scout-verified listings
            </Badge>

            <div className="flex flex-col gap-2 pt-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                Addis Ababa, Ethiopia
              </span>
              <Button
                variant="link"
                className="h-auto justify-start gap-2 p-0 text-sm font-normal text-muted-foreground hover:text-foreground"
                asChild
              >
                <a href="mailto:hello@addiscompass.et">
                  <Mail className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                  hello@addiscompass.et
                </a>
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button size="sm" asChild>
                <Link to="/places">Browse places</Link>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <Link to="/trips/build">Plan a trip</Link>
              </Button>
            </div>
          </div>

          <FooterColumn title="Explore" links={exploreLinks} />
          <FooterColumn title="Plan" links={planLinks} />
          <FooterColumn title="Hosts" links={hostLinks} />
          <FooterColumn title="Account" links={accountLinks} />
        </div>

        <Separator className="my-10" />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © {year} TRIP Addis Compass. All rights reserved · Demo environment
          </p>
          <div className="flex flex-wrap items-center gap-1">
            <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground">
              Privacy
            </Button>
            <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground">
              Terms
            </Button>
            <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground">
              Report an issue
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}
