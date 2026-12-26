import { Link } from "@tanstack/react-router";
import { Compass, Mail, MapPin } from "lucide-react";
import { useI18n } from "@/i18n/context";
import { BRAND } from "@/lib/brand";

const columns = [
  {
    title: "Explore",
    links: [
      { to: "/", label: "Discover" },
      { to: "/places", label: "Places" },
      { to: "/events", label: "Events" },
      { to: "/map", label: "Map" },
      { to: "/for-you", label: "For you" },
    ],
  },
  {
    title: "Plan",
    links: [
      { to: "/trips", label: "My trips" },
      { to: "/trips/build", label: "Build a trip" },
      { to: "/scout", label: "Become a scout" },
      { to: "/settings", label: "Settings" },
    ],
  },
  {
    title: "Partners",
    links: [
      { to: "/login", label: "Sign in" },
      { to: "/business-register", label: "Register a business" },
      { to: "/organizer-register", label: "Register as organizer" },
      { to: "/admin-login", label: "Admin" },
    ],
  },
] as const;

export function WebFooter() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t bg-secondary/40">
      <div className="web-container py-12">
        <div className="grid gap-10 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
          <div className="space-y-4 sm:col-span-3 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Compass className="h-5 w-5" strokeWidth={2.25} />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">{t("appName")}</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Scout-verified places for Addis Ababa.
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0" aria-hidden />
                Addis Ababa, Ethiopia
              </li>
              <li>
                <a
                  href="mailto:hello@addiscompass.et"
                  className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden />
                  hello@addiscompass.et
                </a>
              </li>
            </ul>
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-sm font-semibold">{col.title}</p>
              <ul className="mt-3 space-y-2.5">
                {col.links.map(({ to, label }) => (
                  <li key={to}>
                    <Link
                      to={to}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {BRAND}
          </p>
          <div className="flex gap-5">
            <span>Privacy</span>
            <span>Terms</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
