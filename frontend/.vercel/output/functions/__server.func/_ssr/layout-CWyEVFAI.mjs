import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link, u as useLocation, d as useNavigate } from "../_libs/tanstack__react-router.mjs";
import { i as cn, g as TooltipProvider, D as DropdownMenu, e as DropdownMenuTrigger, a as DropdownMenuContent, c as DropdownMenuLabel, d as DropdownMenuSeparator, b as DropdownMenuItem } from "./dropdown-menu-YJIo7UPg.mjs";
import { useAppStore, useI18n, BRAND } from "./router-WmYntewz.mjs";
import { R as Root, I as Image, F as Fallback } from "../_libs/radix-ui__react-avatar.mjs";
import { D as DASHBOARD_LABEL, d as dashboardPathFor } from "./dashboard-routes-CUIWJPi0.mjs";
import { aB as Sun, ae as Moon, v as ChevronRight, G as Compass, as as Search, aA as Store, a0 as LayoutDashboard, aJ as User, aq as Route, C as Calendar, a6 as LogOut, a5 as LogIn, a9 as MapPin, a7 as Mail } from "../_libs/lucide-react.mjs";
function subscribeSystemTheme(cb) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
function getSystemDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}
function useResolvedDark(theme) {
  return reactExports.useSyncExternalStore(
    theme === "system" ? subscribeSystemTheme : () => () => {
    },
    () => theme === "dark" ? true : theme === "light" ? false : getSystemDark(),
    () => theme === "dark"
  );
}
function ThemeToggle({ className }) {
  const { theme, setTheme } = useAppStore();
  const isDark = useResolvedDark(theme);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      type: "button",
      onClick: () => setTheme(isDark ? "light" : "dark"),
      className: cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm backdrop-blur transition hover:bg-accent",
        className
      ),
      "aria-label": isDark ? "Switch to light mode" : "Switch to dark mode",
      title: isDark ? "Light mode" : "Dark mode",
      children: isDark ? /* @__PURE__ */ jsxRuntimeExports.jsx(Sun, { className: "h-5 w-5", strokeWidth: 2 }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Moon, { className: "h-5 w-5", strokeWidth: 2 })
    }
  );
}
const Card = reactExports.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      ref,
      className: cn("rounded-2xl border bg-card text-card-foreground", className),
      ...props
    }
  )
);
Card.displayName = "Card";
const CardHeader = reactExports.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref, className: cn("flex flex-col space-y-1.5 p-6", className), ...props })
);
CardHeader.displayName = "CardHeader";
const CardTitle = reactExports.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    "div",
    {
      ref,
      className: cn("font-semibold leading-none tracking-tight", className),
      ...props
    }
  )
);
CardTitle.displayName = "CardTitle";
const CardDescription = reactExports.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref, className: cn("text-sm text-muted-foreground", className), ...props })
);
CardDescription.displayName = "CardDescription";
const CardContent = reactExports.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref, className: cn("p-6 pt-0", className), ...props })
);
CardContent.displayName = "CardContent";
const CardFooter = reactExports.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref, className: cn("flex items-center p-6 pt-0", className), ...props })
);
CardFooter.displayName = "CardFooter";
const DESKTOP_QUERY = "(min-width: 768px)";
function subscribe(onStoreChange) {
  const mq = window.matchMedia(DESKTOP_QUERY);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}
function getSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}
function getServerSnapshot() {
  return false;
}
function useDesktopWeb() {
  return reactExports.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
const columns = [
  {
    title: "Explore",
    links: [
      { to: "/", label: "Discover" },
      { to: "/places", label: "Places" },
      { to: "/events", label: "Events" },
      { to: "/map", label: "Map" },
      { to: "/for-you", label: "For you" }
    ]
  },
  {
    title: "Plan",
    links: [
      { to: "/trips", label: "My trips" },
      { to: "/trips/build", label: "Build a trip" },
      { to: "/scout", label: "Become a scout" },
      { to: "/settings", label: "Settings" }
    ]
  },
  {
    title: "Partners",
    links: [
      { to: "/login", label: "Sign in" },
      { to: "/business-register", label: "Register a business" },
      { to: "/organizer-register", label: "Register as organizer" },
      { to: "/admin-login", label: "Admin" }
    ]
  }
];
function WebFooter() {
  const { t } = useI18n();
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  return /* @__PURE__ */ jsxRuntimeExports.jsx("footer", { className: "mt-auto border-t bg-secondary/40", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-container py-12", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-10 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 sm:col-span-3 lg:col-span-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/", className: "inline-flex items-center gap-2.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "h-5 w-5", strokeWidth: 2.25 }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-display text-lg font-bold tracking-tight", children: t("appName") })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-xs text-sm leading-relaxed text-muted-foreground", children: "Scout-verified places for Addis Ababa." }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "space-y-2 text-sm text-muted-foreground", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-4 w-4 shrink-0", "aria-hidden": true }),
            "Addis Ababa, Ethiopia"
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "a",
            {
              href: "mailto:hello@addiscompass.et",
              className: "inline-flex items-center gap-2 transition-colors hover:text-foreground",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Mail, { className: "h-4 w-4 shrink-0", "aria-hidden": true }),
                "hello@addiscompass.et"
              ]
            }
          ) })
        ] })
      ] }),
      columns.map((col) => /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { "aria-label": col.title, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold", children: col.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-3 space-y-2.5", children: col.links.map(({ to, label }) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Link,
          {
            to,
            className: "text-sm text-muted-foreground transition-colors hover:text-foreground",
            children: label
          }
        ) }, to)) })
      ] }, col.title))
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-10 flex flex-col gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
        "© ",
        year,
        " ",
        BRAND,
        " · Demo environment"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-5", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Privacy" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Terms" })
      ] })
    ] })
  ] }) });
}
const Avatar = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  Root,
  {
    ref,
    className: cn("relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full", className),
    ...props
  }
));
Avatar.displayName = Root.displayName;
const AvatarImage = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  Image,
  {
    ref,
    className: cn("aspect-square h-full w-full", className),
    ...props
  }
));
AvatarImage.displayName = Image.displayName;
const AvatarFallback = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
  Fallback,
  {
    ref,
    className: cn(
      "flex h-full w-full items-center justify-center rounded-full bg-muted",
      className
    ),
    ...props
  }
));
AvatarFallback.displayName = Fallback.displayName;
const navLinks = [
  { to: "/", labelKey: "discover", exact: true },
  { to: "/places", labelKey: "places" },
  { to: "/events", labelKey: "events" },
  { to: "/trips", labelKey: "trips" },
  { to: "/map", labelKey: "map" }
];
const partnerLinks = [
  { to: "/business-register", label: "Register your business", icon: Store },
  { to: "/organizer-register", label: "Become an organizer", icon: Calendar }
];
function WebHeader({
  searchQuery,
  onSearchChange,
  overlay = false
}) {
  const [scrolled, setScrolled] = reactExports.useState(false);
  reactExports.useEffect(() => {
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
  const onQueryChange = onSearchChange ?? ((q) => setDiscover({ query: q }));
  const submitSearch = () => {
    if (pathname !== "/") navigate({ to: "/" });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "header",
    {
      className: cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color,color] duration-200",
        clear ? "border-transparent bg-gradient-to-b from-black/45 to-transparent bg-no-repeat text-white" : "bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70"
      ),
      children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-container flex h-16 items-center gap-3 lg:gap-6", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          Link,
          {
            to: "/",
            className: "flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "h-5 w-5", strokeWidth: 2.25 }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "hidden font-display text-[1.0625rem] font-bold tracking-tight lg:inline", children: t("appName") })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "nav",
          {
            "aria-label": "Main",
            className: "flex min-w-0 flex-1 items-center gap-0.5 lg:justify-center",
            children: navLinks.map((link) => {
              const exact = "exact" in link && link.exact;
              const active = exact ? pathname === link.to : pathname.startsWith(link.to);
              return /* @__PURE__ */ jsxRuntimeExports.jsx(
                Link,
                {
                  to: link.to,
                  "aria-current": active ? "page" : void 0,
                  className: cn(
                    "rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors",
                    clear ? active ? "bg-white/20 text-white" : "text-white/85 hover:bg-white/15 hover:text-white" : active ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  ),
                  children: t(link.labelKey)
                },
                link.to
              );
            })
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex shrink-0 items-center gap-1.5", children: [
          !isHome && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative hidden xl:block", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Search,
                {
                  className: cn(
                    "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2",
                    clear ? "text-white/75" : "text-muted-foreground"
                  )
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                "input",
                {
                  type: "search",
                  value: query,
                  onChange: (e) => onQueryChange(e.target.value),
                  onKeyDown: (e) => {
                    if (e.key === "Enter") submitSearch();
                  },
                  placeholder: "Search places…",
                  "aria-label": "Search places",
                  className: cn(
                    "h-9 w-52 rounded-full border border-transparent pl-9 pr-3 text-sm outline-none transition focus:border-ring focus:bg-card focus:text-foreground focus:ring-3 focus:ring-ring/20",
                    clear ? "bg-white/15 text-white placeholder:text-white/70" : "bg-secondary placeholder:text-muted-foreground"
                  )
                }
              )
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Link,
              {
                to: "/",
                "aria-label": "Search places",
                className: cn(
                  "flex h-9 w-9 items-center justify-center rounded-full transition xl:hidden",
                  clear ? "text-white hover:bg-white/15" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                ),
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "h-[1.125rem] w-[1.125rem]" })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            Link,
            {
              to: "/business-register",
              className: cn(
                "hidden h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition lg:inline-flex",
                clear ? "text-white hover:bg-white/15" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              ),
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Store, { className: "h-4 w-4" }),
                "For business"
              ]
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            ThemeToggle,
            {
              className: cn(
                "h-9 w-9 border-0 bg-transparent shadow-none",
                clear ? "text-white hover:bg-white/15" : "hover:bg-secondary"
              )
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenu, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              DropdownMenuTrigger,
              {
                className: "ml-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                "aria-label": "Account menu",
                children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Avatar, { className: "h-9 w-9", children: [
                  user?.avatar ? /* @__PURE__ */ jsxRuntimeExports.jsx(AvatarImage, { src: user.avatar, alt: "" }) : null,
                  /* @__PURE__ */ jsxRuntimeExports.jsx(AvatarFallback, { className: "bg-primary text-xs font-bold text-primary-foreground", children: avatarInitial })
                ] })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuContent, { align: "end", className: "w-60", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuLabel, { className: "font-normal", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-sm font-semibold", children: user?.name ?? "Guest" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-xs text-muted-foreground", children: user ? user.email : "Browsing as guest" })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuSeparator, {}),
              user && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuItem, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: dashboardPathFor(user.role), children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(LayoutDashboard, { className: "h-4 w-4" }),
                  DASHBOARD_LABEL[dashboardPathFor(user.role)]
                ] }) }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuItem, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/profile", children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(User, { className: "h-4 w-4" }),
                  "Account"
                ] }) })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuItem, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/trips", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { className: "h-4 w-4" }),
                t("myTrips")
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuSeparator, {}),
              /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuLabel, { className: "text-xs font-medium text-muted-foreground", children: "Join as a partner" }),
              partnerLinks.map(({ to, label, icon: Icon }) => /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuItem, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to, children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-4 w-4" }),
                label
              ] }) }, to)),
              /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuSeparator, {}),
              user ? /* @__PURE__ */ jsxRuntimeExports.jsxs(DropdownMenuItem, { onSelect: () => signOut(), children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { className: "h-4 w-4" }),
                t("signOut")
              ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx(DropdownMenuItem, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/login", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(LogIn, { className: "h-4 w-4" }),
                t("signIn")
              ] }) })
            ] })
          ] })
        ] })
      ] })
    }
  );
}
function WebAppLayout({
  children,
  searchQuery,
  onSearchChange,
  overlayHeader = false
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(TooltipProvider, { delayDuration: 200, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex min-h-dvh flex-col bg-background", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      WebHeader,
      {
        searchQuery,
        onSearchChange,
        overlay: overlayHeader
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: overlayHeader ? "-mt-[65px] flex-1" : "flex-1", children }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(WebFooter, {})
  ] }) });
}
const webCard = "web-card";
function webPillClass(active) {
  return `web-pill ${active ? "web-pill-active" : ""}`;
}
function ResponsiveLayout({
  web,
  mobile
}) {
  const isDesktop = useDesktopWeb();
  const [mounted, setMounted] = reactExports.useState(false);
  reactExports.useEffect(() => setMounted(true), []);
  const showWeb = !mounted || isDesktop;
  const showMobile = !mounted || !isDesktop;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hidden min-h-dvh w-full bg-[var(--web-bg)] md:block", children: showWeb ? web : null }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-h-dvh w-full md:hidden", children: showMobile ? mobile : null })
  ] });
}
function WebSectionHeader({
  title,
  action,
  className = ""
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `mb-5 flex items-center justify-between gap-4 ${className}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "web-section-title", children: title }),
    action
  ] });
}
function WebBreadcrumb({ items, className = "" }) {
  const steps = [{ label: "Home", to: "/" }, ...items];
  return /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { "aria-label": "Breadcrumb", className: `min-w-0 text-sm ${className}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "flex flex-wrap items-center gap-1.5", children: steps.map((item, i) => {
    const last = i === steps.length - 1;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex min-w-0 items-center gap-1.5", children: [
      i > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-3.5 w-3.5 shrink-0 text-[var(--web-muted)]", "aria-hidden": true }),
      item.to && !last ? /* @__PURE__ */ jsxRuntimeExports.jsx(
        Link,
        {
          to: item.to,
          className: "text-[var(--web-muted)] transition hover:text-[var(--web-brown-dark)]",
          children: item.label
        }
      ) : /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          "aria-current": last ? "page" : void 0,
          className: "truncate font-semibold text-[var(--web-brown-dark)]",
          children: item.label
        }
      )
    ] }, `${item.label}-${i}`);
  }) }) });
}
function WebPageShell({
  children,
  title,
  headerExtra,
  searchQuery,
  onSearchChange,
  breadcrumb,
  sidebar,
  hideHeader = false
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(WebAppLayout, { searchQuery, onSearchChange, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-container py-6 lg:py-8", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "sr-only", children: title }),
    !hideHeader && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-6 flex flex-wrap items-center justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(WebBreadcrumb, { items: breadcrumb ?? [{ label: title }] }),
      headerExtra
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${sidebar ? "grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]" : ""}`, children: [
      sidebar && /* @__PURE__ */ jsxRuntimeExports.jsx("aside", { className: "hidden md:block", children: sidebar }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "min-w-0", children })
    ] })
  ] }) });
}
export {
  Card as C,
  ResponsiveLayout as R,
  ThemeToggle as T,
  WebAppLayout as W,
  CardContent as a,
  CardFooter as b,
  WebBreadcrumb as c,
  WebPageShell as d,
  WebSectionHeader as e,
  webPillClass as f,
  webCard as w
};
