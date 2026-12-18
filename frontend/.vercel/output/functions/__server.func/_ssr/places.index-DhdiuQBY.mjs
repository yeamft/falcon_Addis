import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { useAppStore } from "./router-WmYntewz.mjs";
import { u as usePlacesCatalog, f as filterDestinations, q as quickCategories } from "./places-catalog-_5vlTjb0.mjs";
import { W as WebPlaceCard, P as PlaceRow } from "./WebPlaceCard-B-sdYth2.mjs";
import { S as SPEND_BANDS } from "./pricing-aQ8NG905.mjs";
import { G as GOOD_FOR, a as GOOD_FOR_LABEL } from "./visitor-info-Di2HtNxd.mjs";
import { d as WebPageShell, R as ResponsiveLayout } from "./layout-CWyEVFAI.mjs";
import "../_libs/sonner.mjs";
import { as as Search, u as ChevronLeft, v as ChevronRight } from "../_libs/lucide-react.mjs";
import "../_runtime.mjs";
import "../_libs/tanstack__react-router.mjs";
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
import "./dropdown-menu-YJIo7UPg.mjs";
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
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
import "./rating-CNOjPgPm.mjs";
import "../_libs/class-variance-authority.mjs";
import "./button-qvJpUJMM.mjs";
import "../_libs/radix-ui__react-avatar.mjs";
import "../_libs/@radix-ui/react-use-is-hydrated+[...].mjs";
import "../_libs/use-sync-external-store.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
const IDS = ["restaurants", "coffee", "hotels", "attractions", "parks", "markets", "pools", "fun"];
function MobileCategoryChips({ places }) {
  const { discover, setDiscover } = useAppStore();
  const chips = reactExports.useMemo(
    () => IDS.map((id) => ({
      id,
      label: quickCategories.find((q) => q.id === id).label,
      count: filterDestinations(places, { quickCategory: id }).length
    })).filter((c) => c.count > 0),
    [places]
  );
  const chip = (id, label, count) => {
    const selected = (discover.quickCategory ?? null) === id;
    return /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        "aria-pressed": selected,
        onClick: () => setDiscover({ quickCategory: id }),
        className: `inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition ${selected ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`,
        children: [
          label,
          count !== void 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: selected ? "opacity-80" : "text-muted-foreground", children: count })
        ]
      },
      id ?? "all"
    );
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1", children: [
    chip(null, "All"),
    chips.map((c) => chip(c.id, c.label, c.count))
  ] });
}
const CLEARED_FILTERS = {
  query: "",
  chip: "All",
  quickCategory: null,
  neighborhood: null,
  priceLevel: null,
  openNow: false,
  recentlyVerified: false,
  cashOnly: false,
  vibe: null,
  goodFor: null
};
const PLACE_CATEGORY_IDS = [
  "restaurants",
  "coffee",
  "hotels",
  "attractions",
  "parks",
  "markets",
  "pools",
  "fun",
  "nightlife"
];
const TOGGLES = [
  { key: "openNow", label: "Open now" },
  { key: "recentlyVerified", label: "Verified in the last 90 days" }
];
const sectionLabel = "mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--web-muted)]";
function WebFiltersPanel({
  places,
  resultCount
}) {
  const { discover, setDiscover } = useAppStore();
  const base = reactExports.useMemo(
    () => ({
      query: discover.query,
      quickCategory: discover.quickCategory,
      neighborhood: discover.neighborhood,
      priceLevel: discover.priceLevel,
      openNow: discover.openNow,
      recentlyVerified: discover.recentlyVerified,
      goodFor: discover.goodFor
    }),
    [discover]
  );
  const categoryPool = reactExports.useMemo(
    () => filterDestinations(places, { ...base, quickCategory: null }),
    [places, base]
  );
  const categoryTotal = categoryPool.length;
  const categories = reactExports.useMemo(() => {
    const pool = categoryPool;
    return PLACE_CATEGORY_IDS.map((id) => {
      const c = quickCategories.find((q) => q.id === id);
      return { id, label: c.label, count: filterDestinations(pool, { quickCategory: id }).length };
    }).filter((c) => c.count > 0 || c.id === discover.quickCategory);
  }, [categoryPool, discover.quickCategory]);
  const areaPool = reactExports.useMemo(
    () => filterDestinations(places, { ...base, neighborhood: null }),
    [places, base]
  );
  const areas = reactExports.useMemo(() => {
    const counts = /* @__PURE__ */ new Map();
    for (const p of places) counts.set(p.neighborhood, 0);
    for (const p of areaPool) counts.set(p.neighborhood, (counts.get(p.neighborhood) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [places, areaPool]);
  const pricePool = reactExports.useMemo(
    () => filterDestinations(places, { ...base, priceLevel: null }),
    [places, base]
  );
  const priceOptions = reactExports.useMemo(
    () => [
      { level: null, label: "Any price", count: pricePool.length },
      ...SPEND_BANDS.map((b) => ({
        level: b.band,
        label: b.label,
        count: filterDestinations(pricePool, { priceLevel: b.band }).length
      }))
    ],
    [pricePool]
  );
  const goodForPool = reactExports.useMemo(
    () => filterDestinations(places, { ...base, goodFor: null }),
    [places, base]
  );
  const goodForOptions = reactExports.useMemo(
    () => GOOD_FOR.map((g) => ({
      id: g,
      label: GOOD_FOR_LABEL[g],
      count: goodForPool.filter((p) => p.goodFor?.includes(g)).length
    })),
    [goodForPool]
  );
  const active = Boolean(discover.query) || Boolean(discover.quickCategory) || Boolean(discover.neighborhood) || discover.priceLevel !== null || discover.openNow || discover.recentlyVerified || discover.cashOnly || discover.chip !== "All" || discover.vibe !== null || discover.goodFor !== null;
  const clearAll = () => setDiscover(CLEARED_FILTERS);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "aside",
    {
      "aria-label": "Filters",
      className: "web-card no-scrollbar sticky top-[5.5rem] max-h-[calc(100vh-7rem)] space-y-6 overflow-y-auto overscroll-contain p-5 text-[var(--web-brown-dark)]",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-baseline justify-between gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold", children: "Filters" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-[var(--web-muted)]", "aria-live": "polite", children: [
              resultCount,
              " ",
              resultCount === 1 ? "place" : "places"
            ] })
          ] }),
          active && /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: clearAll,
              className: "text-xs font-semibold text-primary hover:underline",
              children: "Clear all"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "filter-category", className: `block ${sectionLabel}`, children: "Category" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              id: "filter-category",
              value: discover.quickCategory ?? "",
              onChange: (e) => setDiscover({ quickCategory: e.target.value || null }),
              className: "h-10 w-full rounded-xl border border-[var(--web-border)] bg-[var(--web-bg)] px-3 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: "", children: [
                  "All categories (",
                  categoryTotal,
                  ")"
                ] }),
                categories.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: c.id, children: [
                  c.label,
                  " (",
                  c.count,
                  ")"
                ] }, c.id))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "filter-area", className: `block ${sectionLabel}`, children: "Area" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs(
            "select",
            {
              id: "filter-area",
              value: discover.neighborhood ?? "",
              onChange: (e) => setDiscover({ neighborhood: e.target.value || null }),
              className: "h-10 w-full rounded-xl border border-[var(--web-border)] bg-[var(--web-bg)] px-3 text-sm outline-none transition focus:border-primary focus:ring-3 focus:ring-primary/15",
              children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: "", children: [
                  "All areas (",
                  areaPool.length,
                  ")"
                ] }),
                areas.map(([name, count]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("option", { value: name, children: [
                  name,
                  " (",
                  count,
                  ")"
                ] }, name))
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { className: sectionLabel, children: "Typical spend per person" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-1", children: priceOptions.map(({ level, label, count }) => {
            const selected = discover.priceLevel === level;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                "aria-pressed": selected,
                onClick: () => setDiscover({ priceLevel: level }),
                disabled: !selected && count === 0,
                className: `flex h-9 w-full items-center justify-between rounded-lg px-3 text-sm transition disabled:opacity-40 ${selected ? "bg-primary text-primary-foreground" : "text-[var(--web-brown-dark)] hover:bg-[var(--web-bg)]"}`,
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: label }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `text-xs ${selected ? "opacity-80" : "text-[var(--web-muted)]"}`, children: count })
                ]
              },
              label
            );
          }) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-[11px] leading-snug text-[var(--web-muted)]", children: "From listed prices where we have them, otherwise our estimate. Hotels are priced per night and places without prices only show under “Any price”." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { className: sectionLabel, children: "Good for" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-1.5", children: goodForOptions.map(({ id, label, count }) => {
            const selected = discover.goodFor === id;
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "button",
              {
                type: "button",
                "aria-pressed": selected,
                disabled: !selected && count === 0,
                onClick: () => setDiscover({ goodFor: selected ? null : id }),
                className: `rounded-full px-3 py-1 text-xs font-medium transition disabled:opacity-40 ${selected ? "bg-primary text-primary-foreground" : "bg-[var(--web-bg)] text-[var(--web-brown-dark)] ring-1 ring-[var(--web-border)] hover:ring-primary/40"}`,
                children: [
                  label,
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "opacity-70", children: count })
                ]
              },
              id
            );
          }) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("fieldset", { className: "space-y-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("legend", { className: sectionLabel, children: "Show only" }),
          TOGGLES.map(({ key, label }) => {
            const on = discover[key];
            return /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "label",
              {
                className: "flex cursor-pointer items-center justify-between gap-3 rounded-lg py-1.5 text-sm",
                children: [
                  label,
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "button",
                    {
                      type: "button",
                      role: "switch",
                      "aria-checked": on,
                      "aria-label": label,
                      onClick: () => setDiscover({ [key]: !on }),
                      className: `relative h-5 w-9 shrink-0 rounded-full transition ${on ? "bg-primary" : "bg-[var(--web-border)]"}`,
                      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
                        "span",
                        {
                          className: `absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-[#fff] shadow transition ${on ? "translate-x-4" : ""}`
                        }
                      )
                    }
                  )
                ]
              },
              key
            );
          })
        ] })
      ]
    }
  );
}
const PAGE_SIZE = 12;
function PlacesPage() {
  const {
    discover,
    setDiscover
  } = useAppStore();
  const {
    destinations
  } = usePlacesCatalog();
  const setDiscoverRef = reactExports.useRef(setDiscover);
  reactExports.useEffect(() => {
    setDiscoverRef.current = setDiscover;
  }, [setDiscover]);
  reactExports.useEffect(() => () => {
    if (!window.location.pathname.startsWith("/places")) setDiscoverRef.current(CLEARED_FILTERS);
  }, []);
  const filtered = filterDestinations(destinations, {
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
  const filterKey = JSON.stringify([discover.query, discover.chip, discover.quickCategory, discover.neighborhood, discover.priceLevel, discover.openNow, discover.recentlyVerified, discover.cashOnly, discover.vibe, discover.goodFor]);
  const [paging, setPaging] = reactExports.useState({
    key: filterKey,
    page: 1
  });
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = paging.key === filterKey ? Math.min(paging.page, pageCount) : 1;
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const goToPage = (next) => {
    setPaging({
      key: filterKey,
      page: next
    });
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };
  const pager = /* @__PURE__ */ jsxRuntimeExports.jsx(Pager, { page, pageCount, total: filtered.length, onChange: goToPage });
  const web = /* @__PURE__ */ jsxRuntimeExports.jsx(WebPageShell, { title: "Places", searchQuery: discover.query, onSearchChange: (query) => setDiscover({
    query
  }), sidebar: /* @__PURE__ */ jsxRuntimeExports.jsx(WebFiltersPanel, { places: destinations, resultCount: filtered.length }), children: filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-card flex flex-col items-center justify-center p-16 text-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-[var(--web-brown-dark)]", children: "No places match your filters" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm text-[var(--web-muted)]", children: "Try clearing filters or a different neighborhood." })
  ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "web-grid-places", children: pageItems.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx(WebPlaceCard, { place: d }, d.id)) }),
    pager
  ] }) });
  const mobile = /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "px-5 pb-3 pt-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold", children: "Places" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 flex items-center gap-2 rounded-2xl bg-secondary px-4 py-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "h-4 w-4 shrink-0 text-muted-foreground" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { value: discover.query, onChange: (e) => setDiscover({
          query: e.target.value
        }), placeholder: "Search places…", className: "flex-1 bg-transparent text-sm outline-none" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-5 pb-3", children: /* @__PURE__ */ jsxRuntimeExports.jsx(MobileCategoryChips, { places: destinations }) }),
    filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mx-4 rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-border", children: "No places match." }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-4 pb-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "space-y-2.5", children: pageItems.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceRow, { d }) }, d.id)) }),
      pager
    ] })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web, mobile });
}
function pageList(page, count) {
  const wanted = new Set([1, count, page - 1, page, page + 1].filter((n) => n >= 1 && n <= count));
  const sorted = [...wanted].sort((a, b) => a - b);
  const out = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}
function Pager({
  page,
  pageCount,
  total,
  onChange
}) {
  if (pageCount <= 1) return null;
  const from = (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);
  const btn = "grid h-9 min-w-9 place-items-center rounded-full border border-border bg-card px-3 text-sm font-semibold transition hover:bg-secondary disabled:pointer-events-none disabled:opacity-40";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { "aria-label": "Pages", className: "mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-between", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground", children: [
      "Showing ",
      from,
      "–",
      to,
      " of ",
      total,
      " places"
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1.5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: btn, onClick: () => onChange(page - 1), disabled: page === 1, "aria-label": "Previous page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronLeft, { className: "h-4 w-4" }) }),
      pageList(page, pageCount).map((n, i) => n === "gap" ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "px-1 text-muted-foreground", "aria-hidden": true, children: "…" }, `gap-${i}`) : /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => onChange(n), "aria-current": n === page ? "page" : void 0, "aria-label": `Page ${n}`, className: n === page ? `${btn} border-primary bg-primary text-primary-foreground hover:bg-primary` : btn, children: n }, n)),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", className: btn, onClick: () => onChange(page + 1), disabled: page === pageCount, "aria-label": "Next page", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-4 w-4" }) })
    ] })
  ] });
}
export {
  PlacesPage as component
};
