import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Calendar,
  Compass,
  LogIn,
  LogOut,
  Route,
  Search,
  Store,
  User,
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/hooks/use-app-store";
import { DASHBOARD_LABEL, dashboardPathFor } from "@/lib/dashboard-routes";
import { useI18n } from "@/i18n/context";

const navLinks = [
  { to: "/", labelKey: "discover", exact: true },
  { to: "/places", labelKey: "places" },
  { to: "/events", labelKey: "events" },
  { to: "/trips", labelKey: "trips" },
  { to: "/map", labelKey: "map" },
] as const;

const partnerLinks = [
  { to: "/business-register", label: "Register your business", icon: Store },
  { to: "/organizer-register", label: "Become an organizer", icon: Calendar },
] as const;

export function WebHeader({
  searchQuery,
  onSearchChange,
  overlay = false,
}: {
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  /** Sit transparently over a hero photo until the page is scrolled. */
  overlay?: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [overlay]);
  const clear = overlay && !scrolled;
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const navigate = useNavigate();
  const { user, discover, setDiscover, signOut } = useAppStore();
  const { t } = useI18n();
  const avatarInitial = (user?.name?.[0] ?? "G").toUpperCase();
  const query = searchQuery ?? discover.query;
  const onQueryChange = onSearchChange ?? ((q: string) => setDiscover({ query: q }));

  const submitSearch = () => {
    if (pathname !== "/") navigate({ to: "/" });
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color,color] duration-200",
        clear
          ? "border-transparent bg-gradient-to-b from-black/45 to-transparent bg-no-repeat text-white"
          : "bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70",
      )}
    >
      <div className="web-container flex h-16 items-center gap-3 lg:gap-6">
        {/* Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Compass className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <span className="hidden font-display text-[1.0625rem] font-bold tracking-tight lg:inline">
            {t("appName")}
          </span>
        </Link>

        {/* Primary navigation */}
        <nav
          aria-label="Main"
          className="flex min-w-0 flex-1 items-center gap-0.5 lg:justify-center"
        >
          {navLinks.map((link) => {
            const exact = "exact" in link && link.exact;
            const active = exact ? pathname === link.to : pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                  clear
                    ? active
                      ? "bg-white/20 text-white"
                      : "text-white/85 hover:bg-white/15 hover:text-white"
                    : active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                {t(link.labelKey)}
              </Link>
            );
          })}
        </nav>

        {/* Utilities */}
        <div className="flex shrink-0 items-center gap-1.5">
          {/* Home has its own big search box, so the header one is hidden there. */}
          {!isHome && (
            <>
              <div className="relative hidden xl:block">
                <Search
                  className={cn(
                    "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2",
                    clear ? "text-white/75" : "text-muted-foreground",
                  )}
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => onQueryChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") submitSearch();
                  }}
                  placeholder="Search places…"
                  aria-label="Search places"
                  className={cn(
                    "h-9 w-52 rounded-full border border-transparent pl-9 pr-3 text-sm outline-none transition focus:border-ring focus:bg-card focus:text-foreground focus:ring-3 focus:ring-ring/20",
                    clear
                      ? "bg-white/15 text-white placeholder:text-white/70"
                      : "bg-secondary placeholder:text-muted-foreground",
                  )}
                />
              </div>
              <Link
                to="/"
                aria-label="Search places"
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full transition xl:hidden",
                  clear
                    ? "text-white hover:bg-white/15"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <Search className="h-[1.125rem] w-[1.125rem]" />
              </Link>
            </>
          )}

          <Link
            to="/business-register"
            className={cn(
              "hidden h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition lg:inline-flex",
              clear
                ? "text-white hover:bg-white/15"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
          >
            <Store className="h-4 w-4" />
            For business
          </Link>

          <ThemeToggle
            className={cn(
              "h-9 w-9 border-0 bg-transparent shadow-none",
              clear ? "text-white hover:bg-white/15" : "hover:bg-secondary",
            )}
          />

          <DropdownMenu>
            <DropdownMenuTrigger
              className="ml-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              aria-label="Account menu"
            >
              <Avatar className="h-9 w-9">
                {user?.avatar ? <AvatarImage src={user.avatar} alt="" /> : null}
                <AvatarFallback className="bg-primary text-xs font-bold text-primary-foreground">
                  {avatarInitial}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="font-normal">
                <p className="truncate text-sm font-semibold">{user?.name ?? "Guest"}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {user ? user.email : "Browsing as guest"}
                </p>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {user && (
                <>
                  <DropdownMenuItem asChild>
                    <Link to={dashboardPathFor(user.role)}>
                      <LayoutDashboard className="h-4 w-4" />
                      {DASHBOARD_LABEL[dashboardPathFor(user.role)]}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile">
                      <User className="h-4 w-4" />
                      Account
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuItem asChild>
                <Link to="/trips">
                  <Route className="h-4 w-4" />
                  {t("myTrips")}
                </Link>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
              <DropdownMenuLabel className="text-xs font-medium text-muted-foreground">
                Join as a partner
              </DropdownMenuLabel>
              {partnerLinks.map(({ to, label, icon: Icon }) => (
                <DropdownMenuItem key={to} asChild>
                  <Link to={to}>
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                </DropdownMenuItem>
              ))}

              <DropdownMenuSeparator />
              {user ? (
                <DropdownMenuItem onSelect={() => signOut()}>
                  <LogOut className="h-4 w-4" />
                  {t("signOut")}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem asChild>
                  <Link to="/login">
                    <LogIn className="h-4 w-4" />
                    {t("signIn")}
                  </Link>
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
