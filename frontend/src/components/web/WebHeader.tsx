import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Compass, MapPin, Search } from "lucide-react";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";
import { LanguageToggle } from "@/components/LanguageToggle";

const navLinks = [
  { to: "/", label: "Discover", exact: true },
  { to: "/places", label: "Places" },
  { to: "/events", label: "Events" },
  { to: "/trips", label: "Trips" },
  { to: "/map", label: "Map" },
] as const;

export function WebHeader({
  searchQuery,
  onSearchChange,
}: {
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAppStore();
  const { language } = useI18n();
  const avatarInitial = (user?.name?.[0] ?? "G").toUpperCase();

  return (
    <header className="web-header-bar sticky top-0 z-50">
      <div className="web-container flex h-[4.25rem] items-center gap-6 lg:gap-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--web-olive)] text-white shadow-sm">
            <Compass className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[var(--web-brown-dark)]">
            dsf
          </span>
          <span className="hidden text-xs font-medium text-[var(--web-muted)] sm:inline">Addis</span>
        </Link>

        <button
          type="button"
          className="web-btn-secondary hidden !rounded-full !py-2 md:inline-flex"
        >
          <MapPin className="h-4 w-4 text-[var(--web-olive)]" />
          Addis Ababa
          <ChevronDown className="h-4 w-4 opacity-50" />
        </button>

        <nav className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {navLinks.map(({ to, label, exact }) => {
            const active = exact ? pathname === to : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`web-nav-link px-3 py-2 ${active ? "web-nav-link-active" : ""}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <LanguageToggle className="hidden border-0 bg-transparent p-2 text-sm font-medium text-[var(--web-muted)] hover:text-[var(--web-brown-dark)] sm:flex" />
          <span className="hidden text-xs font-semibold text-[var(--web-muted)] sm:inline">
            {language === "am" ? "አማ" : "EN"}
          </span>

          <div className="relative hidden sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--web-muted)]" />
            <input
              value={searchQuery ?? ""}
              onChange={(e) => onSearchChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") navigate({ to: "/" });
              }}
              placeholder="Search places…"
              className="web-input !w-44 lg:!w-52"
              aria-label="Search"
            />
          </div>

          <Link
            to="/profile"
            className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--web-brown-dark)] text-xs font-bold text-white ring-2 ring-[var(--web-surface)] transition hover:ring-[var(--web-tan-muted)]"
            title={user?.name ?? "Profile"}
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              avatarInitial
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
