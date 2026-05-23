import { Link } from "@tanstack/react-router";
import { Compass, Mail, MapPin } from "lucide-react";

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
  { to: "/business", label: "Business portal" },
  { to: "/organizer", label: "Event organizer" },
  { to: "/admin", label: "Admin" },
] as const;

const accountLinks = [
  { to: "/profile", label: "Profile" },
  { to: "/settings", label: "Settings" },
] as const;

function FooterColumn({ title, links }: { title: string; links: readonly { to: string; label: string }[] }) {
  return (
    <div>
      <p className="web-eyebrow mb-3">{title}</p>
      <ul className="space-y-2">
        {links.map(({ to, label }) => (
          <li key={to}>
            <Link
              to={to}
              className="text-sm text-[var(--web-muted)] transition hover:text-[var(--web-brown-dark)]"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WebFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[var(--web-border)] bg-[var(--web-surface)]">
      <div className="web-container py-12 lg:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,minmax(0,1fr))]">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--web-olive)] text-white">
                <Compass className="h-5 w-5" strokeWidth={2.25} />
              </span>
              <span className="font-display text-lg font-bold text-[var(--web-brown-dark)]">TRIP</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--web-muted)]">
              Scout-verified discovery and landmark navigation for Addis Ababa — built for how the city actually
              works.
            </p>
            <div className="mt-4 flex flex-col gap-2 text-sm text-[var(--web-muted)]">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--web-olive)]" />
                Addis Ababa, Ethiopia
              </span>
              <a
                href="mailto:hello@addiscompass.et"
                className="inline-flex items-center gap-2 transition hover:text-[var(--web-brown-dark)]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[var(--web-olive)]" />
                hello@addiscompass.et
              </a>
            </div>
          </div>

          <FooterColumn title="Explore" links={exploreLinks} />
          <FooterColumn title="Plan" links={planLinks} />
          <FooterColumn title="Hosts" links={hostLinks} />
          <FooterColumn title="Account" links={accountLinks} />
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-[var(--web-border)] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--web-muted)]">
            © {year} TRIP Addis Compass. Scout-verified listings · demo environment.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
            <button type="button" className="text-[var(--web-muted)] transition hover:text-[var(--web-brown-dark)]">
              Privacy
            </button>
            <button type="button" className="text-[var(--web-muted)] transition hover:text-[var(--web-brown-dark)]">
              Terms
            </button>
            <button type="button" className="text-[var(--web-muted)] transition hover:text-[var(--web-brown-dark)]">
              Report an issue
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
