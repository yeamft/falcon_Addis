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
import { AuthForm } from "@/components/AuthForm";
import { BackToHome } from "@/components/BackToHome";
import { RoleLoginPanel } from "@/components/RoleLoginPanel";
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
        aside: "border-r border-[var(--pc-border)] bg-[var(--pc-surface)] text-[var(--pc-text)]",
        logo: "border-[var(--pc-border-soft)] text-[var(--pc-text)]",
        logoMark: "bg-primary text-primary-foreground",
        logoSub: "text-[var(--pc-text-3)]",
        group: "text-[var(--pc-text-3)] hover:text-[var(--pc-text-2)]",
        item: "text-[var(--pc-text-2)] hover:bg-[var(--pc-hover)] hover:text-[var(--pc-text)]",
        active: "bg-primary/10 font-semibold text-primary",
        bar: "bg-primary",
        divider: "border-[var(--pc-border-soft)]",
        name: "text-[var(--pc-text)]",
        sub: "text-[var(--pc-text-3)]",
        avatar: "bg-primary text-primary-foreground",
      }
    : {
        aside: "bg-[#001529] text-white",
        logo: "border-white/10 text-white",
        logoMark: "bg-[#1677ff] text-white",
        logoSub: "text-white/45",
        group: "text-white/40 hover:text-white/70",
        item: "text-white/70 hover:bg-white/[0.06] hover:text-white",
        active: "bg-[#1677ff] font-medium text-white",
        bar: "bg-white",
        divider: "border-white/10",
        name: "text-white",
        sub: "text-white/45",
        avatar: "bg-[#1677ff] text-white",
      };
  const navigate = useNavigate();
  const [dashTheme, setDashTheme] = useDashboardTheme();
  useApplyDashboardTheme(dashTheme);
  const [collapsed, setCollapsedState] = useState(false);
  // Remember a collapsed sidebar between visits (read after mount, so SSR markup matches).
  useEffect(() => {
    setCollapsedState(localStorage.getItem(COLLAPSE_KEY) === "1");
  }, []);
  const setCollapsed = (next: boolean) => {
    setCollapsedState(next);
    localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
  };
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
    <nav className="flex-1 space-y-3 overflow-y-auto py-3" aria-label={`${brand} navigation`}>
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
                  "mx-3 mb-1 flex h-7 w-[calc(100%-24px)] items-center gap-2 rounded-md px-3 text-left text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors",
                  sb.group,
                )}
              >
                <span className="flex-1">{group.name}</span>
                <ChevronDown
                  className={cn("h-3.5 w-3.5 transition-transform", !open && "-rotate-90")}
                />
              </button>
            )}
            {group.name && mini && gi > 0 && (
              <div className={cn("mx-5 mb-2 border-t", sb.divider)} aria-hidden />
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
                      "relative mx-3 mb-0.5 flex h-9 w-[calc(100%-24px)] items-center gap-3 rounded-lg text-left text-sm transition-colors",
                      mini ? "justify-center px-0" : "px-3",
                      active ? sb.active : sb.item,
                    )}
                  >
                    {active && !mini && (
                      <span
                        className={cn(
                          "absolute top-1.5 bottom-1.5 -left-3 w-[3px] rounded-r-full",
                          sb.bar,
                        )}
                        aria-hidden
                      />
                    )}
                    <ItemIcon className="h-4 w-4 shrink-0" />
                    {!mini && <span className="flex-1 truncate">{item.label}</span>}
                    {item.badge ? (
                      mini ? (
                        <span
                          className="absolute top-1.5 right-2.5 h-2 w-2 rounded-full bg-[#ff4d4f]"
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

  const initial = userName.trim().charAt(0).toUpperCase() || "?";

  /** Account links, the signed-in user and sign-out, pinned to the bottom of the sidebar. */
  const footer = (mini: boolean) => {
    const cls = cn(
      "mx-3 flex h-9 w-[calc(100%-24px)] items-center gap-3 rounded-lg text-left text-sm transition-colors",
      mini ? "justify-center px-0" : "px-3",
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
      <div className={cn("space-y-0.5 border-t py-3", sb.divider)}>
        {(sidebarFooter ?? []).map((l) =>
          withTip(
            l.label,
            <Link key={l.label} to={l.to} className={cls} onClick={() => setMobileOpen(false)}>
              <l.icon className="h-4 w-4 shrink-0" />
              {!mini && l.label}
            </Link>,
          ),
        )}
        <div
          className={cn(
            "mx-3 mt-1 flex items-center gap-3 rounded-lg py-2",
            mini ? "justify-center" : "px-3",
          )}
        >
          {withTip(
            mini ? "Sign out" : userName,
            mini ? (
              <button
                key="signout"
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold",
                  sb.avatar,
                )}
              >
                {initial}
              </button>
            ) : (
              <span
                key="avatar"
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold",
                  sb.avatar,
                )}
                aria-hidden
              >
                {initial}
              </span>
            ),
          )}
          {!mini && (
            <>
              <span className="min-w-0 flex-1 leading-tight">
                <span className={cn("block truncate text-sm font-medium", sb.name)}>
                  {userName}
                </span>
                <span className={cn("block truncate text-xs", sb.sub)}>{userEmail}</span>
              </span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={onSignOut}
                    aria-label="Sign out"
                    className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-md", sb.item)}
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Sign out</TooltipContent>
              </Tooltip>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <TooltipProvider delayDuration={150}>
      <div className="portal-colony flex min-h-dvh bg-[var(--pc-bg)] text-sm text-[var(--pc-text)]">
        <aside
          className={cn(
            "sticky top-0 hidden h-dvh shrink-0 flex-col transition-[width] duration-200 lg:flex",
            sb.aside,
            collapsed ? "w-[72px]" : "w-[248px]",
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
              "portal-colony flex w-[248px] flex-col border-0 p-0",
              sb.aside,
              !light && "[&>button]:text-white",
            )}
          >
            <SheetTitle className="sr-only">{brand} navigation</SheetTitle>
            {logo(false)}
            {renderMenu(false)}
            {footer(false)}
          </SheetContent>
        </Sheet>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-[60px] items-center gap-3 border-b border-[var(--pc-border)] bg-[var(--pc-surface)]/90 px-4 backdrop-blur supports-[backdrop-filter]:bg-[var(--pc-surface)]/75 sm:px-6">
            <button
              type="button"
              aria-label="Toggle sidebar"
              aria-expanded={!collapsed}
              onClick={() => {
                if (window.matchMedia("(min-width: 1024px)").matches) setCollapsed(!collapsed);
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

const COLLAPSE_KEY = "portal-sidebar-collapsed";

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
  // Keeps the form up after sign-in until it has offered a PIN; then this page shows as usual.
  const [signingIn, setSigningIn] = useState(false);

  // Signed out: show the sign-in form itself, with no intro card around it.
  if (!user || signingIn) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10 text-foreground">
        <div className="w-full max-w-md">
          <BackToHome />
          {loginTo === "/admin-login" ? (
            <RoleLoginPanel portal="admin" variant="web" redirectTo="/admin" showHeader={false} />
          ) : (
            <AuthForm
              onAuthStart={() => setSigningIn(true)}
              onSuccess={() => setSigningIn(false)}
            />
          )}
        </div>
      </main>
    );
  }

  return (
    <CenteredCard>
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-6 w-6" />
      </span>
      <h1 className="mt-4 text-center font-display text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1.5 text-center text-sm text-muted-foreground">{description}</p>

      {home ? (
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
function CenteredCard({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md">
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
      </div>
    </main>
  );
}
