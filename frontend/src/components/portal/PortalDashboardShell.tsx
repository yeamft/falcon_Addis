import { useEffect, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  ChevronDown,
  Globe,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAppStore } from "@/hooks/use-app-store";
import { useApplyDashboardTheme, useDashboardTheme } from "@/hooks/use-dashboard-theme";
import { DASHBOARD_LABEL, dashboardPathFor } from "@/lib/dashboard-routes";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

export type PortalNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Items waiting in this section; shown as a count when above zero. */
  badge?: number;
  /** Sidebar group heading; consecutive items with the same group are listed together. */
  group?: string;
};

/** Colony-style admin layout: navy sidebar, white 60px header, light content area. */
export function PortalDashboardShell({
  brand,
  title,
  subtitle,
  userName,
  userEmail,
  icon: Icon,
  navItems,
  activeHref,
  onNavigate,
  actions,
  onSignOut,
  sidebarTheme = "dark",
  sidebarFooter,
  children,
}: {
  brand: string;
  title: string;
  subtitle?: string;
  userName: string;
  userEmail: string;
  icon: LucideIcon;
  navItems: PortalNavItem[];
  activeHref?: string;
  onNavigate?: (item: PortalNavItem) => void;
  actions?: ReactNode;
  onSignOut: () => void;
  /** "light": white sidebar in the app's brand colour, for the traveler dashboard. */
  sidebarTheme?: "dark" | "light";
  /** Extra links at the bottom of the sidebar (light theme). */
  sidebarFooter?: { label: string; to: "/" | "/profile" | "/settings"; icon: LucideIcon }[];
  children: ReactNode;
}) {
  const light = sidebarTheme === "light";
  const sb = light
    ? {
        aside: "border-r border-[var(--pc-border)] bg-white",
        logo: "border-[var(--pc-border-soft)] text-[var(--pc-text)]",
        logoMark: "bg-primary text-primary-foreground",
        logoSub: "text-[var(--pc-text-3)]",
        group: "text-[var(--pc-text-3)] hover:text-[var(--pc-text)]",
        item: "text-[var(--pc-text-2)] hover:bg-[var(--pc-hover)] hover:text-[var(--pc-text)]",
        active: "bg-primary/10 font-semibold text-primary",
        avatar: "bg-primary text-primary-foreground",
      }
    : {
        aside: "bg-[#001529]",
        logo: "border-white/10 text-white",
        logoMark: "bg-[#1677ff] text-white",
        logoSub: "text-white/45",
        group: "text-white/65 hover:text-white",
        item: "text-white/65 hover:text-white",
        active: "bg-[#1677ff] text-white",
        avatar: "bg-[#1677ff] text-white",
      };
  const navigate = useNavigate();
  const [dashTheme, setDashTheme] = useDashboardTheme();
  useApplyDashboardTheme(dashTheme);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [closedGroups, setClosedGroups] = useState<Set<string>>(new Set());
  const activeItem = navItems.find((n) => n.href === activeHref) ?? navItems[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (item: PortalNavItem) => {
    setMobileOpen(false);
    if (onNavigate) onNavigate(item);
    else window.location.hash = item.href;
  };

  // Consecutive items sharing a group render under one heading.
  const groups: { name?: string; items: PortalNavItem[] }[] = [];
  for (const item of navItems) {
    const last = groups[groups.length - 1];
    if (last && last.name === item.group) last.items.push(item);
    else groups.push({ name: item.group, items: [item] });
  }

  const toggleGroup = (name: string) =>
    setClosedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });

  const renderMenu = (mini: boolean) => (
    <nav className="flex-1 space-y-1 overflow-y-auto py-2" aria-label={`${brand} navigation`}>
      {groups.map((group, gi) => {
        const open = !group.name || mini || !closedGroups.has(group.name);
        return (
          <div key={group.name ?? `g${gi}`}>
            {group.name && !mini && (
              <button
                type="button"
                onClick={() => toggleGroup(group.name!)}
                aria-expanded={open}
                className={cn(
                  "mx-2 flex h-10 w-[calc(100%-16px)] items-center gap-2.5 rounded-md px-4 text-left text-sm transition-colors",
                  sb.group,
                )}
              >
                <span className="flex-1">{group.name}</span>
                <ChevronDown
                  className={cn("h-3.5 w-3.5 transition-transform", !open && "-rotate-90")}
                />
              </button>
            )}
            {open &&
              group.items.map((item) => {
                const active = item.href === activeItem?.href;
                const ItemIcon = item.icon;
                const button = (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => go(item)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative mx-2 flex h-10 w-[calc(100%-16px)] items-center gap-2.5 rounded-md text-left text-sm transition-colors",
                      mini ? "justify-center px-0" : group.name ? "pr-4 pl-10" : "px-4",
                      light && "h-11 rounded-lg",
                      active ? sb.active : sb.item,
                    )}
                  >
                    <ItemIcon className="h-4 w-4 shrink-0" />
                    {!mini && <span className="flex-1 truncate">{item.label}</span>}
                    {item.badge ? (
                      mini ? (
                        <span
                          className="absolute top-2 right-4 h-2 w-2 rounded-full bg-[#ff4d4f]"
                          aria-label={`${item.badge} waiting`}
                        />
                      ) : (
                        <span
                          className="min-w-5 rounded-full bg-[#ff4d4f] px-1.5 text-center text-xs leading-5 text-white tabular-nums"
                          aria-label={`${item.badge} waiting`}
                        >
                          {item.badge}
                        </span>
                      )
                    ) : null}
                  </button>
                );
                return mini ? (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>{button}</TooltipTrigger>
                    <TooltipContent side="right">{item.label}</TooltipContent>
                  </Tooltip>
                ) : (
                  button
                );
              })}
          </div>
        );
      })}
    </nav>
  );

  const logo = (mini: boolean) => (
    <Link
      to="/"
      className={cn(
        "flex h-[60px] shrink-0 items-center gap-2 border-b px-4",
        sb.logo,
        mini && "justify-center px-0",
      )}
    >
      <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-md", sb.logoMark)}>
        <Icon className="h-4 w-4" />
      </span>
      {!mini && (
        <span className="min-w-0 truncate">
          <strong className="text-base font-semibold tracking-[-0.01em]">{BRAND}</strong>
          <span className={cn("ml-1.5 text-xs", sb.logoSub)}>{brand}</span>
        </span>
      )}
    </Link>
  );

  /** Light theme: account links and sign-out pinned to the bottom of the sidebar. */
  const footer = (mini: boolean) => {
    if (!light) return null;
    const cls = cn(
      "mx-2 flex h-10 w-[calc(100%-16px)] items-center gap-2.5 rounded-lg text-left text-sm transition-colors",
      mini ? "justify-center px-0" : "px-4",
      sb.item,
    );
    const withTip = (label: string, el: ReactNode) =>
      mini ? (
        <Tooltip key={label}>
          <TooltipTrigger asChild>{el}</TooltipTrigger>
          <TooltipContent side="right">{label}</TooltipContent>
        </Tooltip>
      ) : (
        el
      );
    return (
      <div className="space-y-1 border-t border-[var(--pc-border-soft)] py-2">
        {(sidebarFooter ?? []).map((l) =>
          withTip(
            l.label,
            <Link key={l.label} to={l.to} className={cls} onClick={() => setMobileOpen(false)}>
              <l.icon className="h-4 w-4 shrink-0" />
              {!mini && l.label}
            </Link>,
          ),
        )}
        {withTip(
          "Sign out",
          <button key="signout" type="button" onClick={onSignOut} className={cls}>
            <LogOut className="h-4 w-4 shrink-0" />
            {!mini && "Sign out"}
          </button>,
        )}
      </div>
    );
  };

  const initial = userName.trim().charAt(0).toUpperCase() || "?";

  return (
    <TooltipProvider delayDuration={150}>
      <div className="portal-colony flex min-h-dvh bg-[var(--pc-bg)] text-sm text-[var(--pc-text)]">
        <aside
          className={cn(
            "sticky top-0 hidden h-dvh shrink-0 flex-col transition-[width] duration-200 lg:flex",
            sb.aside,
            collapsed ? "w-[72px]" : "w-[232px]",
          )}
        >
          {logo(collapsed)}
          {renderMenu(collapsed)}
          {footer(collapsed)}
        </aside>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="left"
            className={cn(
              "portal-colony flex w-[232px] flex-col border-0 p-0",
              light
                ? "bg-white text-[var(--pc-text)]"
                : "bg-[#001529] text-white [&>button]:text-white",
            )}
          >
            <SheetTitle className="sr-only">{brand} navigation</SheetTitle>
            {logo(false)}
            {renderMenu(false)}
            {footer(false)}
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-[60px] items-center gap-3 border-b border-[var(--pc-border)] bg-white px-4">
            <button
              type="button"
              aria-label="Toggle sidebar"
              aria-expanded={!collapsed}
              onClick={() => {
                if (window.matchMedia("(min-width: 1024px)").matches) setCollapsed((c) => !c);
                else setMobileOpen(true);
              }}
              className="grid h-8 w-8 place-items-center rounded-md text-[var(--pc-text-2)] hover:bg-[var(--pc-hover)]"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-[18px] w-[18px]" />
              ) : (
                <PanelLeftClose className="h-[18px] w-[18px]" />
              )}
            </button>
            <nav aria-label="Breadcrumb" className="hidden min-w-0 text-sm sm:block">
              <ol className="flex items-center gap-2 text-[var(--pc-text-3)]">
                <li>{brand}</li>
                <li aria-hidden>/</li>
                <li className="truncate text-[var(--pc-text)]" aria-current="page">
                  {activeItem?.label ?? title}
                </li>
              </ol>
            </nav>
            <div className="flex-1" />
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open search"
              className={cn(
                "h-8 items-center gap-2 rounded-md px-2.5 text-sm text-[var(--pc-text-3)] hover:bg-[var(--pc-hover)]",
                light ? "hidden" : "inline-flex",
              )}
            >
              <Search className="h-4 w-4" />
              <span className="hidden md:inline">Search…</span>
              <kbd className="hidden rounded border border-[var(--pc-border)] bg-[var(--pc-bg)] px-1.5 font-mono text-[11px] md:inline">
                ⌘K
              </kbd>
            </button>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setDashTheme(dashTheme === "dark" ? "light" : "dark")}
                  aria-label={dashTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                  className="grid h-8 w-8 place-items-center rounded-md text-[var(--pc-text-2)] hover:bg-[var(--pc-hover)]"
                >
                  {dashTheme === "dark" ? (
                    <Sun className="h-[18px] w-[18px]" />
                  ) : (
                    <Moon className="h-[18px] w-[18px]" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent>{dashTheme === "dark" ? "Light mode" : "Dark mode"}</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  to="/"
                  aria-label="Public site"
                  className="grid h-8 w-8 place-items-center rounded-md text-[var(--pc-text-2)] hover:bg-[var(--pc-hover)]"
                >
                  <Globe className="h-[18px] w-[18px]" />
                </Link>
              </TooltipTrigger>
              <TooltipContent>Public site</TooltipContent>
            </Tooltip>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Account menu"
                  className={cn(
                    "ml-1 grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full text-sm font-semibold",
                    sb.avatar,
                  )}
                >
                  {initial}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-semibold">{userName}</p>
                  <p className="truncate text-xs text-[var(--pc-text-3)]">{userEmail}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/">
                    <ArrowLeft className="h-4 w-4" /> Public site
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={onSignOut}>
                  <LogOut className="h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>

          <main id="main" className="mx-auto w-full max-w-[1600px] p-4 sm:p-6">
            <header className="mb-6 flex flex-wrap items-start gap-4">
              <div className="min-w-0 flex-1">
                <h1 className="mb-1 text-2xl font-semibold">{title}</h1>
                {subtitle && <p className="max-w-[68ch] text-[var(--pc-text-2)]">{subtitle}</p>}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </header>
            {children}
          </main>
        </div>

        <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen}>
          <CommandInput placeholder="Go to…" />
          <CommandList>
            <CommandEmpty>Nothing found.</CommandEmpty>
            <CommandGroup heading="Navigate">
              {navItems.map((item) => (
                <CommandItem
                  key={item.href}
                  value={`${item.group ?? ""} ${item.label}`}
                  onSelect={() => {
                    setPaletteOpen(false);
                    go(item);
                  }}
                >
                  <item.icon /> {item.label}
                  {item.badge ? (
                    <span className="ml-auto text-xs text-[var(--pc-text-3)]">
                      {item.badge} waiting
                    </span>
                  ) : null}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading="Account">
              <CommandItem
                onSelect={() => {
                  setPaletteOpen(false);
                  void navigate({ to: "/" });
                }}
              >
                <Globe /> Public site
              </CommandItem>
              <CommandItem
                onSelect={() => {
                  setPaletteOpen(false);
                  onSignOut();
                }}
              >
                <LogOut /> Sign out
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </div>
    </TooltipProvider>
  );
}

/** Shown instead of a portal when the visitor isn't signed in with the right account. */
export function PortalAccessGate({
  brand,
  title,
  description,
  loginTo,
  loginLabel,
  icon: Icon,
}: {
  brand: string;
  title: string;
  description: string;
  loginTo: "/admin-login" | "/login";
  loginLabel: string;
  icon: LucideIcon;
}) {
  const { user } = useAppStore();
  const home = user ? dashboardPathFor(user.role) : null;

  return (
    <CenteredCard>
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-6 w-6" />
      </span>
      <h1 className="mt-4 text-center font-display text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1.5 text-center text-sm text-muted-foreground">{description}</p>

      {user && home ? (
        <>
          <p className="mt-6 rounded-xl bg-secondary px-4 py-3 text-center text-sm">
            You're signed in as <strong>{user.name}</strong>, which doesn't have{" "}
            {brand.toLowerCase()} access.
          </p>
          <Link
            to={home}
            className="mt-4 flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:brightness-110"
          >
            Go to {DASHBOARD_LABEL[home].toLowerCase()}
          </Link>
        </>
      ) : (
        <Link
          to={loginTo}
          className="mt-6 flex h-11 w-full items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:brightness-110"
        >
          {loginLabel}
        </Link>
      )}
    </CenteredCard>
  );
}

/** Sign-in page for a separate portal (admin): the form centred on a plain page. */
export function PortalLoginShell({
  brand,
  title,
  description,
  icon: Icon,
  children,
}: {
  brand: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <CenteredCard bare>
      <div className="mb-6 flex flex-col items-center text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Icon className="h-6 w-6" />
        </span>
        <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          {BRAND} {brand}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </CenteredCard>
  );
}

function CenteredCard({ children, bare = false }: { children: ReactNode; bare?: boolean }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md">
        {bare ? (
          children
        ) : (
          <div className="rounded-3xl border border-border bg-card p-7 shadow-xl shadow-black/5 sm:p-8">
            {children}
            <div className="mt-6 border-t border-border pt-5 text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Back to {BRAND}
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
