import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { u as useEmblaCarousel } from "../_libs/embla-carousel-react.mjs";
import { i as cn } from "./dropdown-menu-YJIo7UPg.mjs";
import { B as Button } from "./button-qvJpUJMM.mjs";
import { useAppStore } from "./router-WmYntewz.mjs";
import { e as WebSectionHeader, R as ResponsiveLayout, d as WebPageShell } from "./layout-CWyEVFAI.mjs";
import { u as usePlacesCatalog } from "./places-catalog-_5vlTjb0.mjs";
import "../_libs/sonner.mjs";
import { af as Music, _ as Laugh, K as Drama, aA as Store, aP as UtensilsCrossed, aI as Trophy, B as Baby, ay as Sparkles, a1 as LayoutGrid, p as CalendarX, C as Calendar, a9 as MapPin, j as Bookmark, aj as Pause, am as Play, u as ChevronLeft, v as ChevronRight, d as ArrowLeft, e as ArrowRight } from "../_libs/lucide-react.mjs";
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
import "../_libs/embla-carousel-reactive-utils.mjs";
import "../_libs/embla-carousel.mjs";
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
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "../_libs/class-variance-authority.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
import "../_libs/radix-ui__react-avatar.mjs";
import "../_libs/@radix-ui/react-use-is-hydrated+[...].mjs";
import "../_libs/use-sync-external-store.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
import "./pricing-aQ8NG905.mjs";
const CarouselContext = reactExports.createContext(null);
function useCarousel() {
  const context = reactExports.useContext(CarouselContext);
  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }
  return context;
}
const Carousel = reactExports.forwardRef(({ orientation = "horizontal", opts, setApi, plugins, className, children, ...props }, ref) => {
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      axis: orientation === "horizontal" ? "x" : "y"
    },
    plugins
  );
  const [canScrollPrev, setCanScrollPrev] = reactExports.useState(false);
  const [canScrollNext, setCanScrollNext] = reactExports.useState(false);
  const onSelect = reactExports.useCallback((api2) => {
    if (!api2) {
      return;
    }
    setCanScrollPrev(api2.canScrollPrev());
    setCanScrollNext(api2.canScrollNext());
  }, []);
  const scrollPrev = reactExports.useCallback(() => {
    api?.scrollPrev();
  }, [api]);
  const scrollNext = reactExports.useCallback(() => {
    api?.scrollNext();
  }, [api]);
  const handleKeyDown = reactExports.useCallback(
    (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollNext();
      }
    },
    [scrollPrev, scrollNext]
  );
  reactExports.useEffect(() => {
    if (!api || !setApi) {
      return;
    }
    setApi(api);
  }, [api, setApi]);
  reactExports.useEffect(() => {
    if (!api) {
      return;
    }
    onSelect(api);
    api.on("reInit", onSelect);
    api.on("select", onSelect);
    return () => {
      api?.off("select", onSelect);
    };
  }, [api, onSelect]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    CarouselContext.Provider,
    {
      value: {
        carouselRef,
        api,
        opts,
        orientation: orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext
      },
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          ref,
          onKeyDownCapture: handleKeyDown,
          className: cn("relative", className),
          role: "region",
          "aria-roledescription": "carousel",
          ...props,
          children
        }
      )
    }
  );
});
Carousel.displayName = "Carousel";
const CarouselContent = reactExports.forwardRef(
  ({ className, ...props }, ref) => {
    const { carouselRef, orientation } = useCarousel();
    return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { ref: carouselRef, className: "overflow-hidden", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        ref,
        className: cn(
          "flex",
          orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col",
          className
        ),
        ...props
      }
    ) });
  }
);
CarouselContent.displayName = "CarouselContent";
const CarouselItem = reactExports.forwardRef(
  ({ className, ...props }, ref) => {
    const { orientation } = useCarousel();
    return /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        ref,
        role: "group",
        "aria-roledescription": "slide",
        className: cn(
          "min-w-0 shrink-0 grow-0 basis-full",
          orientation === "horizontal" ? "pl-4" : "pt-4",
          className
        ),
        ...props
      }
    );
  }
);
CarouselItem.displayName = "CarouselItem";
const CarouselPrevious = reactExports.forwardRef(
  ({ className, variant = "outline", size = "icon", ...props }, ref) => {
    const { orientation, scrollPrev, canScrollPrev } = useCarousel();
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Button,
      {
        ref,
        variant,
        size,
        className: cn(
          "absolute  h-8 w-8 rounded-full",
          orientation === "horizontal" ? "-left-12 top-1/2 -translate-y-1/2" : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
          className
        ),
        disabled: !canScrollPrev,
        onClick: scrollPrev,
        ...props,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "h-4 w-4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Previous slide" })
        ]
      }
    );
  }
);
CarouselPrevious.displayName = "CarouselPrevious";
const CarouselNext = reactExports.forwardRef(
  ({ className, variant = "outline", size = "icon", ...props }, ref) => {
    const { orientation, scrollNext, canScrollNext } = useCarousel();
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Button,
      {
        ref,
        variant,
        size,
        className: cn(
          "absolute h-8 w-8 rounded-full",
          orientation === "horizontal" ? "-right-12 top-1/2 -translate-y-1/2" : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
          className
        ),
        disabled: !canScrollNext,
        onClick: scrollNext,
        ...props,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-4 w-4" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "sr-only", children: "Next slide" })
        ]
      }
    );
  }
);
CarouselNext.displayName = "CarouselNext";
const AUTOPLAY_MS = 6e3;
function FeaturedEventsCarousel({
  events,
  compact = false
}) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const [api, setApi] = reactExports.useState();
  const [index, setIndex] = reactExports.useState(0);
  const [playing, setPlaying] = reactExports.useState(true);
  const [hovering, setHovering] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);
  reactExports.useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);
  reactExports.useEffect(() => {
    if (!api || !playing || hovering || events.length < 2) return;
    const timer = window.setInterval(() => api.scrollNext(), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [api, playing, hovering, events.length]);
  const go = reactExports.useCallback((i) => api?.scrollTo(i), [api]);
  if (events.length === 0) return null;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "section",
    {
      "aria-roledescription": "carousel",
      "aria-label": "Featured events",
      onMouseEnter: () => setHovering(true),
      onMouseLeave: () => setHovering(false),
      onFocusCapture: () => setHovering(true),
      onBlurCapture: () => setHovering(false),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Carousel, { setApi, opts: { loop: events.length > 1, align: "start" }, children: /* @__PURE__ */ jsxRuntimeExports.jsx(CarouselContent, { className: "-ml-4", children: events.map((e, i) => {
          const saved = savedPlaceIds.includes(e.id);
          return /* @__PURE__ */ jsxRuntimeExports.jsx(
            CarouselItem,
            {
              className: cn("pl-4", compact ? "basis-[88%]" : "basis-full lg:basis-[82%]"),
              "aria-roledescription": "slide",
              "aria-label": `${i + 1} of ${events.length}: ${e.name}`,
              children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
                "article",
                {
                  className: cn(
                    "relative overflow-hidden rounded-3xl bg-neutral-900 text-white",
                    compact ? "aspect-[4/5]" : "aspect-[21/9] min-h-[20rem]"
                  ),
                  children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "img",
                      {
                        src: e.image,
                        alt: "",
                        className: "absolute inset-0 h-full w-full object-cover",
                        loading: i === 0 ? "eager" : "lazy"
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "div",
                      {
                        className: "absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/5",
                        "aria-hidden": true
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsxs(
                      "div",
                      {
                        className: cn(
                          "absolute inset-x-0 bottom-0 flex flex-col gap-3",
                          compact ? "p-5" : "p-8 lg:max-w-[70%]"
                        ),
                        children: [
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2 text-xs font-semibold", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-primary px-2.5 py-1 text-primary-foreground", children: "Featured" }),
                            e.eventDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 backdrop-blur-sm", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "h-3.5 w-3.5" }),
                              " ",
                              e.eventDate
                            ] })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsx(
                            "h3",
                            {
                              className: cn(
                                "font-display font-bold leading-tight",
                                compact ? "text-2xl" : "text-3xl lg:text-4xl"
                              ),
                              children: e.name
                            }
                          ),
                          !compact && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "line-clamp-2 text-white/85", children: e.tagline }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", children: [
                              /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-4 w-4" }),
                              " ",
                              e.neighborhood
                            ] }),
                            e.eventPrice && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-semibold text-white", children: e.eventPrice })
                          ] }),
                          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-1 flex gap-2", children: [
                            /* @__PURE__ */ jsxRuntimeExports.jsx(
                              Link,
                              {
                                to: "/places/$id",
                                params: { id: e.id },
                                className: "inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-neutral-900 transition hover:bg-white/90",
                                children: "See details"
                              }
                            ),
                            /* @__PURE__ */ jsxRuntimeExports.jsxs(
                              "button",
                              {
                                type: "button",
                                onClick: () => toggleSave(e.id),
                                "aria-pressed": saved,
                                className: "inline-flex h-10 items-center gap-1.5 rounded-full border border-white/40 bg-white/10 px-4 text-sm font-semibold backdrop-blur-sm transition hover:bg-white/20",
                                children: [
                                  /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: cn("h-4 w-4", saved && "fill-current") }),
                                  saved ? "Saved" : "Save"
                                ]
                              }
                            )
                          ] })
                        ]
                      }
                    )
                  ]
                }
              )
            },
            e.id
          );
        }) }) }),
        events.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-1 items-center gap-1.5", role: "group", "aria-label": "Choose slide", children: events.map((e, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => go(i),
              "aria-label": `Show ${e.name}`,
              "aria-current": i === index ? "true" : void 0,
              className: cn(
                "h-2 rounded-full transition-all",
                i === index ? "w-6 bg-primary" : "w-2 bg-[var(--web-border)] hover:bg-primary/40"
              )
            },
            e.id
          )) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: () => setPlaying((p) => !p),
              "aria-label": playing ? "Pause slideshow" : "Play slideshow",
              className: "grid h-9 w-9 place-items-center rounded-full border border-[var(--web-border)] bg-card hover:bg-secondary",
              children: playing ? /* @__PURE__ */ jsxRuntimeExports.jsx(Pause, { className: "h-4 w-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Play, { className: "h-4 w-4" })
            }
          ),
          !compact && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => api?.scrollPrev(),
                "aria-label": "Previous event",
                className: "grid h-9 w-9 place-items-center rounded-full border border-[var(--web-border)] bg-card hover:bg-secondary",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "h-4 w-4" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => api?.scrollNext(),
                "aria-label": "Next event",
                className: "grid h-9 w-9 place-items-center rounded-full border border-[var(--web-border)] bg-card hover:bg-secondary",
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-4 w-4" })
              }
            )
          ] })
        ] })
      ]
    }
  );
}
const EVENT_CATEGORIES = [
  { id: "music", label: "Music", icon: Music, tags: ["live music", "jazz", "concert", "band"] },
  { id: "comedy", label: "Comedy", icon: Laugh, tags: ["comedy", "stand-up"] },
  {
    id: "arts",
    label: "Arts & culture",
    icon: Drama,
    tags: ["art", "exhibition", "theatre", "film", "poetry", "culture"]
  },
  { id: "markets", label: "Markets & fairs", icon: Store, tags: ["market", "fair", "bazaar"] },
  {
    id: "food",
    label: "Food & drink",
    icon: UtensilsCrossed,
    tags: ["food", "coffee ceremony", "tasting", "brunch"]
  },
  {
    id: "sports",
    label: "Sports & outdoors",
    icon: Trophy,
    tags: ["run", "sports", "hike", "football"]
  },
  { id: "family", label: "Family", icon: Baby, tags: ["family", "kids"] },
  {
    id: "nightlife",
    label: "Nightlife",
    icon: Sparkles,
    tags: ["dj", "nightlife", "club", "party"]
  }
];
function eventCategoryOf(e) {
  const tags = e.tags.map((t) => t.toLowerCase());
  return EVENT_CATEGORIES.find((c) => c.tags.some((t) => tags.includes(t)))?.id ?? "nightlife";
}
const EVENT_CATEGORY_LABEL = Object.fromEntries(
  EVENT_CATEGORIES.map((c) => [c.id, c.label])
);
function isTonight(e) {
  return e.eventDate ? e.eventDate.toLowerCase().includes("tonight") : e.tags.includes("tonight");
}
function isWeekend(e) {
  return /^(sat|sun)/i.test(e.eventDate ?? "");
}
function isFreeEvent(e) {
  return /free/i.test(e.eventPrice ?? "");
}
function WebEventCard({ event }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(event.id);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "group relative overflow-hidden rounded-2xl border border-[var(--web-border)] bg-card transition-shadow hover:shadow-md", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/places/$id", params: { id: event.id }, className: "block", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative aspect-[16/10] overflow-hidden bg-[var(--web-border)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "img",
          {
            src: event.image,
            alt: "",
            loading: "lazy",
            className: "h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          }
        ),
        event.eventDate && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-neutral-900 shadow-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Calendar, { className: "h-3 w-3" }),
          event.eventDate
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] font-semibold tracking-wide text-[var(--web-muted)] uppercase", children: EVENT_CATEGORY_LABEL[eventCategoryOf(event)] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "mt-0.5 line-clamp-2 font-display sm:line-clamp-1 text-[0.95rem] font-bold text-[var(--web-brown-dark)] group-hover:text-[var(--web-olive)]", children: event.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 flex items-center justify-between gap-2 text-xs text-[var(--web-muted)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex min-w-0 items-center gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-3 w-3 shrink-0" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: event.neighborhood })
          ] }),
          event.eventPrice && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "shrink-0 font-semibold text-[var(--web-brown-dark)]", children: event.eventPrice })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: () => toggleSave(event.id),
        "aria-pressed": saved,
        "aria-label": saved ? `Remove ${event.name} from saved` : `Save ${event.name}`,
        className: "absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-neutral-900 shadow-sm transition hover:bg-white",
        children: /* @__PURE__ */ jsxRuntimeExports.jsx(Bookmark, { className: cn("h-4 w-4", saved && "fill-current text-[var(--web-olive)]") })
      }
    )
  ] });
}
const WHEN_OPTIONS = [{
  id: "any",
  label: "Any day"
}, {
  id: "tonight",
  label: "Tonight"
}, {
  id: "weekend",
  label: "This weekend"
}];
const DAY_ORDER = ["tonight", "mon", "tue", "wed", "thu", "fri", "sat", "sun"];
function dayRank(e) {
  const key = (e.eventDate ?? "").toLowerCase().slice(0, 3);
  const i = DAY_ORDER.findIndex((d) => d.startsWith(key) && key.length > 0);
  return i === -1 ? DAY_ORDER.length : i;
}
const countLabel = (n) => `${n} ${n === 1 ? "event" : "events"}`;
function EventsPage() {
  const {
    events
  } = usePlacesCatalog();
  const [category, setCategory] = reactExports.useState("all");
  const [when, setWhen] = reactExports.useState("any");
  const [freeOnly, setFreeOnly] = reactExports.useState(false);
  const sorted = [...events].sort((a, b) => dayRank(a) - dayRank(b));
  const featured = sorted.slice(0, 5);
  const categories = EVENT_CATEGORIES.map((c) => ({
    ...c,
    count: events.filter((e) => eventCategoryOf(e) === c.id).length
  })).filter((c) => c.count > 0);
  const shown = sorted.filter((e) => (category === "all" || eventCategoryOf(e) === category) && (when === "any" || (when === "tonight" ? isTonight(e) : isWeekend(e))) && (!freeOnly || isFreeEvent(e)));
  const filtered = category !== "all" || when !== "any" || freeOnly;
  const sections = filtered ? [{
    title: countLabel(shown.length),
    items: shown
  }] : [{
    title: "Tonight",
    items: shown.filter(isTonight)
  }, {
    title: "This week",
    items: shown.filter((e) => !isTonight(e) && !isWeekend(e))
  }, {
    title: "This weekend",
    items: shown.filter(isWeekend)
  }].filter((s) => s.items.length > 0);
  const reset = () => {
    setCategory("all");
    setWhen("any");
    setFreeOnly(false);
  };
  const chip = (active) => cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors", active ? "border-[var(--web-brown-dark)] bg-[var(--web-brown-dark)] text-[var(--web-bg)]" : "border-[var(--web-border)] bg-card text-[var(--web-brown-dark)] hover:border-[var(--web-brown-dark)]/40");
  const categoryChips = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { role: "group", "aria-label": "Event category", className: "no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", "aria-pressed": category === "all", onClick: () => setCategory("all"), className: chip(category === "all"), children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(LayoutGrid, { className: "h-4 w-4" }),
      " All"
    ] }),
    categories.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", "aria-pressed": category === c.id, onClick: () => setCategory(category === c.id ? "all" : c.id), className: chip(category === c.id), children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(c.icon, { className: "h-4 w-4" }),
      " ",
      c.label,
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs opacity-60", children: c.count })
    ] }, c.id))
  ] });
  const secondaryFilters = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { role: "radiogroup", "aria-label": "When", className: "inline-flex rounded-full border border-[var(--web-border)] bg-card p-0.5", children: WHEN_OPTIONS.map((o) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", role: "radio", "aria-checked": when === o.id, onClick: () => setWhen(o.id), className: cn("h-8 rounded-full px-3 text-xs font-semibold transition-colors", when === o.id ? "bg-primary text-primary-foreground" : "text-[var(--web-muted)] hover:text-[var(--web-brown-dark)]"), children: o.label }, o.id)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--web-brown-dark)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: freeOnly, onChange: (e) => setFreeOnly(e.target.checked), className: "h-4 w-4 accent-[var(--primary)]" }),
      "Free only"
    ] }),
    filtered && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: reset, className: "text-sm font-medium text-[var(--web-olive)] hover:underline", children: "Clear filters" })
  ] });
  const results = shown.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[var(--web-border)] px-6 py-14 text-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarX, { className: "h-8 w-8 text-[var(--web-muted)]" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-[var(--web-brown-dark)]", children: "No events match these filters" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: reset, className: "web-btn-primary !py-2 !text-sm", children: "Show all events" })
  ] }) : sections.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-8", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(WebSectionHeader, { title: s.title }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4", children: s.items.map((e) => /* @__PURE__ */ jsxRuntimeExports.jsx(WebEventCard, { event: e }, e.id)) })
  ] }, s.title));
  const web = /* @__PURE__ */ jsxRuntimeExports.jsxs(WebPageShell, { title: "Events", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(FeaturedEventsCarousel, { events: featured }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-10", children: [
      categoryChips,
      secondaryFilters
    ] }),
    results
  ] });
  const mobile = /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "sr-only", children: "Events" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 pt-4 pb-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(FeaturedEventsCarousel, { events: featured, compact: true }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4", children: [
      categoryChips,
      secondaryFilters
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 pb-8", children: results })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web, mobile });
}
export {
  EventsPage as component
};
