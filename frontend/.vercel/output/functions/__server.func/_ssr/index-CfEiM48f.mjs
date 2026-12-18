import { j as jsxRuntimeExports, r as reactExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { P as PlaceCard } from "./PlaceCard-DcYcZfen.mjs";
import { P as PlaceRow, W as WebPlaceCard } from "./WebPlaceCard-B-sdYth2.mjs";
import { useAppStore, BRAND } from "./router-WmYntewz.mjs";
import { b as buildHomeShelves, u as useApiHealth } from "./use-api-sync-C0pVHVhx.mjs";
import { u as usePlacesCatalog, f as filterDestinations, q as quickCategories, a as placeOne, c as placeTwo, e as eventOne, b as placeThree, p as placeFour } from "./places-catalog-_5vlTjb0.mjs";
import { G as GOOD_FOR, a as GOOD_FOR_LABEL } from "./visitor-info-Di2HtNxd.mjs";
import { c as cva } from "../_libs/class-variance-authority.mjs";
import { i as cn } from "./dropdown-menu-YJIo7UPg.mjs";
import { B as Button } from "./button-qvJpUJMM.mjs";
import { R as ResponsiveLayout, W as WebAppLayout, e as WebSectionHeader, C as Card } from "./layout-CWyEVFAI.mjs";
import "../_libs/sonner.mjs";
import { as as Search, aU as X, aP as UtensilsCrossed, Z as Landmark, o as CalendarDays, aq as Route, R as Gamepad2, aR as Waves, a8 as Map, aA as Store, ae as Moon, aF as Trees, F as Coffee, V as Hotel, aO as Utensils, Y as Info, at as SearchX, e as ArrowRight, ay as Sparkles, aQ as Wallet, u as ChevronLeft, v as ChevronRight } from "../_libs/lucide-react.mjs";
import "../_runtime.mjs";
import "../_libs/tanstack__router-core.mjs";
import "../_libs/tanstack__history.mjs";
import "../_libs/seroval.mjs";
import "../_libs/cookie-es.mjs";
import "../_libs/seroval-plugins.mjs";
import "../_libs/react-dom.mjs";
import "util";
import "crypto";
import "async_hooks";
import "stream";
import "node:stream";
import "../_libs/isbot.mjs";
import "./pricing-aQ8NG905.mjs";
import "./rating-CNOjPgPm.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
import "./trip-cost-vuQz_wOO.mjs";
import "../_libs/clsx.mjs";
import "../_libs/radix-ui__react-tooltip.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-id.mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/radix-ui__react-popper.mjs";
import "../_libs/floating-ui__react-dom.mjs";
import "../_libs/floating-ui__dom.mjs";
import "../_libs/floating-ui__core.mjs";
import "../_libs/floating-ui__utils.mjs";
import "../_libs/radix-ui__react-arrow.mjs";
import "../_libs/radix-ui__react-use-size.mjs";
import "../_libs/radix-ui__react-portal.mjs";
import "../_libs/radix-ui__react-presence.mjs";
import "../_libs/@radix-ui/react-use-controllable-state+[...].mjs";
import "../_libs/@radix-ui/react-visually-hidden+[...].mjs";
import "../_libs/radix-ui__react-dropdown-menu.mjs";
import "../_libs/radix-ui__react-menu.mjs";
import "../_libs/radix-ui__react-collection.mjs";
import "../_libs/radix-ui__react-direction.mjs";
import "../_libs/radix-ui__react-focus-guards.mjs";
import "../_libs/radix-ui__react-focus-scope.mjs";
import "../_libs/radix-ui__react-roving-focus.mjs";
import "../_libs/aria-hidden.mjs";
import "../_libs/react-remove-scroll.mjs";
import "tslib";
import "../_libs/react-remove-scroll-bar.mjs";
import "../_libs/react-style-singleton.mjs";
import "../_libs/get-nonce.mjs";
import "../_libs/use-sidecar.mjs";
import "../_libs/use-callback-ref.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/radix-ui__react-avatar.mjs";
import "../_libs/@radix-ui/react-use-is-hydrated+[...].mjs";
import "../_libs/use-sync-external-store.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
function MobileDiscover() {
  const { user, discover, setDiscover } = useAppStore();
  const { destinations, events } = usePlacesCatalog();
  const filteredDestinations = filterDestinations(destinations, {
    query: discover.query,
    chip: discover.chip,
    quickCategory: discover.quickCategory,
    neighborhood: discover.neighborhood,
    priceLevel: discover.priceLevel,
    openNow: discover.openNow,
    recentlyVerified: discover.recentlyVerified,
    cashOnly: discover.cashOnly,
    vibe: discover.vibe,
    goodFor: discover.goodFor
  });
  const browsing = Boolean(
    discover.query || discover.quickCategory || discover.neighborhood || discover.priceLevel || discover.openNow || discover.recentlyVerified || discover.cashOnly || discover.vibe || discover.goodFor
  );
  const shelves = browsing ? [] : buildHomeShelves(destinations, events);
  const avatarInitial = (user?.name?.[0] ?? "G").toUpperCase();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "px-5 pt-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-[28px] leading-tight font-bold", children: user ? `Hi, ${user.name.split(" ")[0]}` : "Where to?" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          Link,
          {
            to: user ? "/profile" : "/login",
            "aria-label": user ? "Your account" : "Sign in",
            className: "grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground",
            children: avatarInitial
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 flex items-center gap-2 rounded-2xl bg-secondary px-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "h-4 w-4 shrink-0 text-muted-foreground" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "search",
            value: discover.query,
            onChange: (e) => setDiscover({ query: e.target.value }),
            placeholder: "Search places in Addis",
            "aria-label": "Search places",
            className: "h-12 flex-1 bg-transparent text-[15px] outline-none"
          }
        ),
        discover.query && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setDiscover({ query: "" }),
            "aria-label": "Clear search",
            className: "grid h-7 w-7 place-items-center rounded-full text-muted-foreground",
            children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4" })
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5",
          role: "group",
          "aria-label": "Good for",
          children: GOOD_FOR.map((g) => {
            const on = discover.goodFor === g;
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                "aria-pressed": on,
                onClick: () => setDiscover({ goodFor: on ? null : g }),
                className: `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`,
                children: GOOD_FOR_LABEL[g]
              },
              g
            );
          })
        }
      )
    ] }),
    browsing ? /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-5 px-4 pb-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex items-center justify-between px-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "font-display text-lg font-bold", children: [
          filteredDestinations.length,
          " ",
          filteredDestinations.length === 1 ? "place" : "places"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setDiscover({
              query: "",
              quickCategory: null,
              neighborhood: null,
              priceLevel: null,
              openNow: false,
              recentlyVerified: false,
              cashOnly: false,
              vibe: null,
              goodFor: null
            }),
            className: "text-sm font-semibold text-primary",
            children: "Clear"
          }
        )
      ] }),
      filteredDestinations.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-border", children: "No places match." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2.5", children: filteredDestinations.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceRow, { d }) }, d.id)) })
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { "aria-label": "Shortcuts", className: "mt-4 grid grid-cols-4 gap-2 px-4", children: SHORTCUTS$1.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Link,
        {
          to: s.to,
          onClick: () => s.category && setDiscover({ quickCategory: s.category, chip: "All" }),
          className: "flex flex-col items-center gap-1.5 rounded-2xl py-2 text-center text-xs font-semibold",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `grid h-14 w-14 place-items-center rounded-2xl ${s.tint}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(s.icon, { className: "h-6 w-6" }) }),
            s.label
          ]
        },
        s.label
      )) }),
      shelves.map((shelf) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        Section,
        {
          title: shelf.title,
          seeAllTo: shelf.id === "events" ? "/events" : "/places",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "no-scrollbar flex snap-x gap-3 overflow-x-auto px-4 pb-1", children: shelf.items.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-[72%] shrink-0 snap-start sm:w-[42%]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceCard, { d }) }, d.id)) })
        },
        shelf.id
      )),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mx-5 mt-6 mb-4 text-[11px] text-muted-foreground", children: "Demo listings: prices and ratings are examples." })
    ] })
  ] });
}
const SHORTCUTS$1 = [
  {
    label: "Eat & drink",
    to: "/places",
    icon: UtensilsCrossed,
    tint: "bg-primary/10 text-primary",
    category: "restaurants"
  },
  {
    label: "Things to do",
    to: "/places",
    icon: Landmark,
    tint: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    category: "attractions"
  },
  {
    label: "Events",
    to: "/events",
    icon: CalendarDays,
    tint: "bg-amber-500/10 text-amber-700 dark:text-amber-400"
  },
  {
    label: "Plan a day",
    to: "/trips/build",
    icon: Route,
    tint: "bg-sky-500/10 text-sky-700 dark:text-sky-400"
  }
];
function Section({
  title,
  children,
  seeAllTo
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex items-end justify-between px-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-lg font-bold", children: title }) }),
      seeAllTo && /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: seeAllTo, className: "text-xs font-semibold text-primary", children: "See all" })
    ] }),
    children
  ] });
}
const alertVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4 [&>svg]:text-foreground [&>svg~*]:pl-7",
  {
    variants: {
      variant: {
        default: "bg-background text-foreground",
        destructive: "border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
const Alert = reactExports.forwardRef(({ className, variant, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref, role: "alert", className: cn(alertVariants({ variant }), className), ...props }));
Alert.displayName = "Alert";
const AlertTitle = reactExports.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    "h5",
    {
      ref,
      className: cn("mb-1 font-medium leading-none tracking-tight", className),
      ...props
    }
  )
);
AlertTitle.displayName = "AlertTitle";
const AlertDescription = reactExports.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref, className: cn("text-sm [&_p]:leading-relaxed", className), ...props }));
AlertDescription.displayName = "AlertDescription";
const TRENDING_BACKGROUNDS = [
  { src: placeOne, label: "Trending café in Addis Ababa" },
  { src: placeTwo, label: "Popular restaurant in Addis Ababa" },
  { src: eventOne, label: "Live event in Addis Ababa" },
  { src: placeThree, label: "Scout verified cultural place" },
  { src: placeFour, label: "Trending outdoor destination" }
];
const SCROLLING_BACKGROUNDS = [...TRENDING_BACKGROUNDS, ...TRENDING_BACKGROUNDS];
function WebHeroBackground() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "web-hero-media", "aria-hidden": true, children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "web-hero-media__track", children: SCROLLING_BACKGROUNDS.map((image, index) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "web-hero-media__panel", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
    "img",
    {
      src: image.src,
      alt: "",
      className: "web-hero-media__img",
      fetchPriority: index === 0 ? "high" : "auto",
      decoding: "async"
    }
  ) }, `${image.label}-${index}`)) }) });
}
const SHORTCUTS = [
  { label: "Eat & drink", icon: UtensilsCrossed, category: "restaurants" },
  { label: "Things to do", icon: Landmark, category: "attractions" },
  { label: "Events", icon: CalendarDays, to: "/events" },
  { label: "Plan a day on a budget", icon: Wallet, to: "/trips/build" },
  { label: "Map", icon: Map, to: "/map" }
];
const shortcutClass = "inline-flex h-10 items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
function WebHero({
  query,
  onQueryChange,
  onSearch,
  onPickCategory
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "web-hero", "aria-label": `Search ${BRAND}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(WebHeroBackground, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "web-hero-overlay", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-container relative z-[2] flex w-full flex-col items-center pt-28 pb-14 text-center md:pt-32 md:pb-20", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-4xl font-bold tracking-tight text-white md:text-5xl", children: "Where to?" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "form",
        {
          role: "search",
          className: "mt-8 flex w-full max-w-2xl items-center gap-2 rounded-full bg-white p-1.5 shadow-2xl",
          onSubmit: (e) => {
            e.preventDefault();
            onSearch();
          },
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "ml-3 h-5 w-5 shrink-0 text-neutral-400", "aria-hidden": true }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "input",
              {
                id: "hero-search",
                type: "search",
                value: query,
                onChange: (e) => onQueryChange(e.target.value),
                placeholder: "Search a place, food or area e.g. coffee in Bole",
                "aria-label": "Search places and events",
                autoComplete: "off",
                className: "h-11 min-w-0 flex-1 bg-transparent text-base text-neutral-900 outline-none placeholder:text-neutral-400"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "submit",
                className: "h-11 shrink-0 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:brightness-110",
                children: "Search"
              }
            )
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { "aria-label": "Quick links", className: "mt-6 flex flex-wrap justify-center gap-2", children: SHORTCUTS.map((s) => {
        const content = /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(s.icon, { className: "h-4 w-4", "aria-hidden": true }),
          s.label
        ] });
        return "category" in s ? /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => onPickCategory(s.category),
            className: shortcutClass,
            children: content
          },
          s.label
        ) : /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: s.to, className: shortcutClass, children: content }, s.label);
      }) })
    ] })
  ] });
}
const categoryIcons = {
  utensils: Utensils,
  hotel: Hotel,
  landmark: Landmark,
  coffee: Coffee,
  trees: Trees,
  moon: Moon,
  store: Store,
  map: Map,
  waves: Waves,
  gamepad: Gamepad2
};
const RESULTS_LIMIT = 12;
function WebDiscover() {
  const { discover, setDiscover } = useAppStore();
  const { data: apiOnline } = useApiHealth();
  const { destinations, events } = usePlacesCatalog();
  const activeCategory = quickCategories.find((c) => c.id === discover.quickCategory);
  const browsing = Boolean(
    discover.query || discover.quickCategory || discover.neighborhood || discover.openNow || discover.recentlyVerified
  );
  const results = browsing ? filterDestinations(destinations, {
    query: discover.query,
    chip: discover.chip,
    quickCategory: discover.quickCategory,
    neighborhood: discover.neighborhood,
    priceLevel: discover.priceLevel,
    openNow: discover.openNow,
    recentlyVerified: discover.recentlyVerified,
    cashOnly: discover.cashOnly,
    vibe: discover.vibe
  }).sort((a, b) => b.rating - a.rating) : [];
  const shelves = browsing ? [] : buildHomeShelves(destinations, events);
  const resultsTitle = discover.query ? `Results for “${discover.query}”` : activeCategory ? activeCategory.label : "Places";
  const clearFilters = () => setDiscover({
    query: "",
    quickCategory: null,
    neighborhood: null,
    openNow: false,
    recentlyVerified: false,
    chip: "All"
  });
  const scrollToContent = () => document.getElementById("discover-content")?.scrollIntoView({ behavior: "smooth" });
  const pickCategory = (id) => {
    setDiscover({ quickCategory: id, chip: "All" });
    scrollToContent();
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    WebAppLayout,
    {
      overlayHeader: true,
      searchQuery: discover.query,
      onSearchChange: (query) => setDiscover({ query }),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          WebHero,
          {
            query: discover.query,
            onQueryChange: (query) => setDiscover({ query }),
            onSearch: scrollToContent,
            onPickCategory: pickCategory
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-container py-10 lg:py-12", children: [
          false,
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { id: "discover-content", className: "scroll-mt-24", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                CategoryChip,
                {
                  label: "All",
                  active: !discover.quickCategory,
                  onClick: () => pickCategory(null)
                }
              ),
              quickCategories.map((cat) => {
                const Icon = categoryIcons[cat.icon];
                const active = discover.quickCategory === cat.id;
                return /* @__PURE__ */ jsxRuntimeExports.jsx(
                  CategoryChip,
                  {
                    label: cat.label,
                    icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-4 w-4", strokeWidth: 1.75 }),
                    active,
                    onClick: () => pickCategory(active ? null : cat.id)
                  },
                  cat.id
                );
              })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-3 flex items-center gap-1.5 text-xs text-muted-foreground", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Info, { className: "h-3.5 w-3.5" }),
              "Demo listings: names, prices and ratings are examples."
            ] })
          ] }),
          browsing ? /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-8", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              WebSectionHeader,
              {
                title: resultsTitle,
                action: /* @__PURE__ */ jsxRuntimeExports.jsxs(Button, { variant: "ghost", size: "sm", className: "h-8 text-xs", onClick: clearFilters, children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-3.5 w-3.5" }),
                  " Clear"
                ] })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-6 flex flex-wrap items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  type: "button",
                  variant: discover.openNow ? "default" : "outline",
                  size: "sm",
                  "aria-pressed": discover.openNow,
                  onClick: () => setDiscover({ openNow: !discover.openNow }),
                  children: "Open now"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  type: "button",
                  variant: discover.recentlyVerified ? "default" : "outline",
                  size: "sm",
                  "aria-pressed": discover.recentlyVerified,
                  onClick: () => setDiscover({ recentlyVerified: !discover.recentlyVerified }),
                  children: "Scout verified"
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-1 text-sm text-muted-foreground", children: [
                results.length,
                " ",
                results.length === 1 ? "place" : "places"
              ] })
            ] }),
            results.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "flex flex-col items-center gap-3 px-6 py-12 text-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(SearchX, { className: "h-8 w-8 text-muted-foreground" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "No places match your search" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-sm text-sm text-muted-foreground", children: "Try a different word or remove a filter to see more places." }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { size: "sm", onClick: clearFilters, children: "Show everything" })
            ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "web-grid-places", children: results.slice(0, RESULTS_LIMIT).map((place) => /* @__PURE__ */ jsxRuntimeExports.jsx(WebPlaceCard, { place }, place.id)) }),
              results.length > RESULTS_LIMIT && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-8 flex justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/places", children: [
                "Show all ",
                results.length,
                " places ",
                /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-4 w-4" })
              ] }) }) })
            ] })
          ] }) : shelves.map((shelf) => /* @__PURE__ */ jsxRuntimeExports.jsx(ShelfRow, { shelf, onSeeAll: pickCategory }, shelf.id)),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(Card, { className: "mt-14 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center lg:p-8", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-xl font-bold tracking-tight", children: "Planning a day out?" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap gap-3", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/trips/build", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "h-4 w-4" }),
                " Plan a trip"
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "outline", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/map", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(Map, { className: "h-4 w-4" }),
                " Open map"
              ] }) })
            ] })
          ] })
        ] })
      ]
    }
  );
}
function CategoryChip({
  label,
  icon,
  active,
  onClick
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "button",
    {
      type: "button",
      "aria-pressed": active,
      onClick,
      className: cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary"
      ),
      children: [
        icon,
        label
      ]
    }
  );
}
function ShelfRow({ shelf, onSeeAll }) {
  const seeAll = shelf.id === "events" ? /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "sm", className: "h-8 text-xs", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/events", children: [
    "All events ",
    /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-3.5 w-3.5" })
  ] }) }) : shelf.quickCategory ? /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Button,
    {
      variant: "ghost",
      size: "sm",
      className: "h-8 text-xs",
      onClick: () => onSeeAll(shelf.quickCategory),
      children: [
        "See all ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-3.5 w-3.5" })
      ]
    }
  ) : /* @__PURE__ */ jsxRuntimeExports.jsx(Button, { variant: "ghost", size: "sm", className: "h-8 text-xs", asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/places", children: [
    "See all ",
    /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-3.5 w-3.5" })
  ] }) });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-12", "aria-labelledby": `shelf-${shelf.id}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-4 flex items-end justify-between gap-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: `shelf-${shelf.id}`, className: "web-section-title", children: shelf.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-0.5 text-sm text-muted-foreground", children: shelf.subtitle })
      ] }),
      seeAll
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ScrollRow, { label: shelf.title, children: shelf.items.map((place) => /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-[17rem] shrink-0 snap-start", children: /* @__PURE__ */ jsxRuntimeExports.jsx(WebPlaceCard, { place }) }, place.id)) })
  ] });
}
function ScrollRow({ label, children }) {
  const ref = reactExports.useRef(null);
  const [canPrev, setCanPrev] = reactExports.useState(false);
  const [canNext, setCanNext] = reactExports.useState(false);
  const update = reactExports.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);
  reactExports.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    let startX = 0;
    let startLeft = 0;
    let dragging = false;
    let moved = false;
    const onDown = (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) {
        moved = true;
        el.style.scrollSnapType = "none";
        el.style.scrollBehavior = "auto";
        el.style.cursor = "grabbing";
        el.setPointerCapture(e.pointerId);
      }
      if (moved) el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      el.style.scrollSnapType = "";
      el.style.scrollBehavior = "";
      el.style.cursor = "";
    };
    const onClick = (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    const onDragStart = (e) => e.preventDefault();
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick, true);
    el.addEventListener("dragstart", onDragStart);
    return () => {
      el.removeEventListener("scroll", update);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick, true);
      el.removeEventListener("dragstart", onDragStart);
      ro.disconnect();
    };
  }, [update]);
  const scrollBy = (dir) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" });
  };
  const arrow = "absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-[var(--web-border)] bg-card shadow-md transition hover:bg-secondary disabled:pointer-events-none disabled:opacity-0";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "group/row relative", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        ref,
        className: "no-scrollbar -mx-1 flex cursor-grab snap-x gap-5 overflow-x-auto scroll-smooth px-1 pb-2 select-none",
        children
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => scrollBy(-1),
        disabled: !canPrev,
        "aria-label": `Scroll ${label} left`,
        className: cn(arrow, "-left-4"),
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "h-5 w-5" })
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => scrollBy(1),
        disabled: !canNext,
        "aria-label": `Scroll ${label} right`,
        className: cn(arrow, "-right-4"),
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-5 w-5" })
      }
    )
  ] });
}
function Discover() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web: /* @__PURE__ */ jsxRuntimeExports.jsx(WebDiscover, {}), mobile: /* @__PURE__ */ jsxRuntimeExports.jsx(MobileDiscover, {}) });
}
export {
  Discover as component
};
