import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Calendar, ChevronDown, Compass, MapPin, Search, Store } from "lucide-react";
import { LanguageToggle } from "@/components/LanguageToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/hooks/use-app-store";
import { useI18n } from "@/i18n/context";

const navLinks = [
  { to: "/", label: "Discover", exact: true },
  { to: "/places", label: "Places" },
  { to: "/events", label: "Events" },
  { to: "/trips", label: "Trips" },
  { to: "/map", label: "Map" },
] as const;

const partnerLinks = [
  { to: "/business-register", label: "Register business", icon: Store },
  { to: "/organizer-register", label: "Register organizer", icon: Calendar },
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
  const { user, discover, setDiscover } = useAppStore();
  const { lang } = useI18n();
  const avatarInitial = (user?.name?.[0] ?? "G").toUpperCase();
  const query = searchQuery ?? discover.query;
  const onQueryChange = onSearchChange ?? ((q: string) => setDiscover({ query: q }));

  const submitSearch = () => {
    if (pathname !== "/") navigate({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 shadow-sm backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
      <div className="web-container flex h-16 items-center gap-4 lg:gap-6">
        <Button variant="ghost" className="h-auto gap-2.5 px-2 hover:bg-transparent" asChild>
          <Link to="/">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Compass className="h-5 w-5" strokeWidth={2.25} />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">sd
              
            </span>
            <Badge variant="secondary" className="hidden font-normal sm:inline-flex">
              Addis
            </Badge>
          </Link>
        </Button>

        <Button variant="outline" size="sm" className="hidden rounded-full md:inline-flex">
          <MapPin className="h-4 w-4 text-primary" />
          Addis Ababa
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>

        <nav className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {navLinks.map((link) => {
            const { to, label } = link;
            const exact = "exact" in link && link.exact;
            const active = exact ? pathname === to : pathname.startsWith(to);
            return (
              <Button
                key={to}
                variant={active ? "secondary" : "ghost"}
                size="sm"
                className={cn("font-medium", active && "shadow-sm")}
                asChild
              >
                <Link to={to}>{label}</Link>
              </Button>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="hidden gap-1.5 font-medium lg:inline-flex">
                Partners
                <ChevronDown className="h-4 w-4 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Partner access</DropdownMenuLabel>
              {partnerLinks.map(({ to, label, icon: Icon }) => (
                <DropdownMenuItem key={to} asChild>
                  <Link to={to}>
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <LanguageToggle className="hidden border-0 bg-transparent p-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:flex" />
          <Badge variant="outline" className="hidden font-semibold sm:inline-flex">
            {lang === "am" ? "አማ" : "EN"}
          </Badge>

          <Separator orientation="vertical" className="hidden h-6 sm:block" />

          <div className="relative hidden sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submitSearch();
              }}
              placeholder="Search places…"
              className="h-9 w-44 pl-9 lg:w-52"
              aria-label="Search"
            />
          </div>

          <Button variant="ghost" size="icon" className="rounded-full" asChild>
            <Link to="/profile" title={user?.name ?? "Profile"}>
              <Avatar className="h-9 w-9 ring-2 ring-border">
                {user?.avatar ? <AvatarImage src={user.avatar} alt="" /> : null}
                <AvatarFallback className="bg-primary text-xs font-bold text-primary-foreground">
                  {avatarInitial}
                </AvatarFallback>
              </Avatar>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
