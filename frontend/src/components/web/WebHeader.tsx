import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { ChevronDown, MapPin, Mountain, Search } from "lucide-react";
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
    <header className="web-header sticky top-0 z-50 border-b border-[var(--web-border)] bg-[var(--web-bg)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-6 lg:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <Mountain className="h-6 w-6 text-[var(--web-brown-dark)]" strokeWidth={2.5} />
          <span className="font-display text-xl font-extrabold tracking-tight text-[var(--web-brown-dark)]">
            
          </span>
        </Link>

        <button
          type="button"
          className="hidden items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-[var(--web-brown-dark)] shadow-sm ring-1 ring-[var(--web-border)] md:flex"
        >
          <MapPin className="h-4 w-4 text-[var(--web-olive)]" />
          Addis Ababa
          <ChevronDown className="h-4 w-4 opacity-60" />
        </button>

        <nav className="hidden flex-1 items-center justify-center gap-8 lg:flex">
          {navLinks.map(({ to, label, exact }) => {
            const active = exact ? pathname === to : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`text-sm font-medium transition-colors ${
                  active
                    ? "text-[var(--web-brown-dark)]"
                    : "text-[var(--web-muted)] hover:text-[var(--web-brown-dark)]"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <LanguageToggle className="hidden border-0 bg-transparent p-1 text-sm font-semibold text-[var(--web-brown-dark)] sm:flex" />
          <span className="hidden text-sm font-semibold uppercase text-[var(--web-brown-dark)] sm:inline">
            {language === "am" ? "አማ" : "EN"}
          </span>

          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--web-muted)]" />
            <input
              value={searchQuery ?? ""}
              onChange={(e) => onSearchChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") navigate({ to: "/" });
              }}
              placeholder="Search"
              className="h-10 w-40 rounded-full bg-white pl-9 pr-4 text-sm outline-none ring-1 ring-[var(--web-border)] focus:ring-2 focus:ring-[var(--web-tan)] lg:w-52"
            />
          </div>

          <Link
            to="/profile"
            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--web-tan)] text-sm font-bold text-white ring-2 ring-white"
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
