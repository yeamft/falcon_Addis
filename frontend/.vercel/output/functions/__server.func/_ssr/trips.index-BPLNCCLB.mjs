import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { d as useNavigate, L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { d as WebPageShell, e as WebSectionHeader, R as ResponsiveLayout } from "./layout-CWyEVFAI.mjs";
import { A as AlertDialog, h as AlertDialogTrigger, c as AlertDialogContent, f as AlertDialogHeader, g as AlertDialogTitle, d as AlertDialogDescription, e as AlertDialogFooter, b as AlertDialogCancel, a as AlertDialogAction } from "./alert-dialog-QRPiuV10.mjs";
import { useAppStore } from "./router-WmYntewz.mjs";
import { u as usePlacesCatalog } from "./places-catalog-_5vlTjb0.mjs";
import { h as formatRange } from "./pricing-aQ8NG905.mjs";
import { b as shareWhatsApp } from "./share-Ctdk8riK.mjs";
import { a as estimateTrip, w as withCostDefaults } from "./trip-cost-vuQz_wOO.mjs";
import { e as ArrowRight, av as Share2, H as Copy, a9 as MapPin, E as Clock, an as Plus, aE as Trash2, aq as Route } from "../_libs/lucide-react.mjs";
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
import "../_libs/radix-ui__react-avatar.mjs";
import "../_libs/@radix-ui/react-use-is-hydrated+[...].mjs";
import "../_libs/use-sync-external-store.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
import "../_libs/radix-ui__react-alert-dialog.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "./button-qvJpUJMM.mjs";
import "../_libs/class-variance-authority.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
const tripTemplates = [
  {
    id: "brunch-crawl",
    title: "Bole Brunch Crawl",
    titleAm: "የቦሌ ብራንች ጉዞ",
    description: "Coffee → garden café → late lunch",
    placeIds: ["kaldis-bole", "garden-cafe", "yod-abyssinia"],
    estimatedBudget: 1200,
    durationHours: 4
  },
  {
    id: "cultural-morning",
    title: "Cultural Morning",
    titleAm: "ባህላዊ ጠዋት",
    description: "Traditional breakfast and coffee ceremony",
    placeIds: ["yod-abyssinia", "kaldis-bole"],
    estimatedBudget: 800,
    durationHours: 3
  },
  {
    id: "nightlife",
    title: "Nightlife Loop",
    titleAm: "የሌሊት ዑደት",
    description: "Rooftop sunset → jazz → late lounge",
    placeIds: ["sky-lounge", "jazz-night", "rooftop-mix"],
    estimatedBudget: 2500,
    durationHours: 6
  }
];
function TripsIndexPage() {
  const {
    trips,
    createTripFromTemplate,
    deleteTrip
  } = useAppStore();
  const {
    getById
  } = usePlacesCatalog();
  const navigate = useNavigate();
  const placesOf = (ids) => ids.map((id) => getById(id)).filter((d) => Boolean(d));
  const costOf = (places, trip) => {
    if (places.length === 0) return null;
    const cost = estimateTrip(places, withCostDefaults(trip?.costSettings));
    return {
      text: formatRange(cost.total),
      people: cost.people,
      rough: cost.hasUncertainPrices
    };
  };
  const applyTemplate = async (id, title, placeIds) => {
    const tripId = await createTripFromTemplate(id, title, placeIds);
    toast.success(`“${title}” added to your trips`);
    void navigate({
      to: "/trips/$id",
      params: {
        id: tripId
      }
    });
  };
  const duplicate = (trip) => {
    void createTripFromTemplate(trip.templateId ?? "copy", `${trip.title} (copy)`, trip.stops.map((s) => s.placeId));
    toast.success("Trip duplicated");
  };
  const share = (trip) => {
    shareWhatsApp(trip.title, `${window.location.origin}/trips/${trip.id}`);
    toast.success("Opening WhatsApp");
  };
  const sortedStops = (trip) => [...trip.stops].sort((a, b) => a.order - b.order);
  const tripCards = trips.map((trip) => {
    const places = placesOf(sortedStops(trip).map((s) => s.placeId));
    const cost = costOf(places, trip);
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "web-card flex flex-col p-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/trips/$id", params: {
        id: trip.id
      }, className: "font-display text-lg font-bold text-[var(--web-brown-dark)] hover:text-[var(--web-olive)]", children: trip.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 line-clamp-2 text-sm text-[var(--web-muted)]", children: places.length === 0 ? "No stops yet" : places.map((p) => p.name).join(" → ") }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-3 text-sm text-[var(--web-brown-dark)]", children: [
        places.length,
        " ",
        places.length === 1 ? "stop" : "stops",
        cost && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
          " · ",
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-semibold", children: [
            cost.rough ? "about " : "",
            cost.text
          ] }),
          " ",
          "for ",
          cost.people
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--web-border)] pt-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/trips/$id", params: {
          id: trip.id
        }, className: "web-btn-primary !py-2 !text-xs", children: [
          "Open ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-3.5 w-3.5" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => share(trip), className: "web-btn-secondary !py-2 !text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Share2, { className: "h-3.5 w-3.5" }),
          " Share"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => duplicate(trip), className: "web-btn-secondary !py-2 !text-xs", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "h-3.5 w-3.5" }),
          " Duplicate"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(DeleteTripButton, { title: trip.title, onConfirm: () => deleteTrip(trip.id) })
      ] })
    ] }, trip.id);
  });
  const templateCards = tripTemplates.map((tmpl) => {
    const places = placesOf(tmpl.placeIds);
    const cost = costOf(places);
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "web-card flex flex-col p-5", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "font-display text-lg font-bold text-[var(--web-brown-dark)]", children: tmpl.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-sm text-[var(--web-muted)]", children: tmpl.description }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "mt-4 space-y-1.5 text-sm text-[var(--web-brown-dark)]", children: places.map((p, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--web-bg)] text-[11px] font-bold ring-1 ring-[var(--web-border)]", children: i + 1 }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "truncate", children: p.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "ml-auto flex shrink-0 items-center gap-1 text-xs text-[var(--web-muted)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-3 w-3" }),
          p.neighborhood
        ] })
      ] }, p.id)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[var(--web-muted)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Clock, { className: "h-3.5 w-3.5" }),
          " About ",
          tmpl.durationHours,
          " hours"
        ] }),
        cost && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-semibold text-[var(--web-brown-dark)]", children: [
            cost.rough ? "about " : "",
            cost.text
          ] }),
          " ",
          "for ",
          cost.people,
          " people"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => void applyTemplate(tmpl.id, tmpl.title, tmpl.placeIds), className: "web-btn-primary mt-auto w-full !py-2.5 !text-sm", style: {
        marginTop: "1.25rem"
      }, children: "Use this plan" })
    ] }, tmpl.id);
  });
  const emptyTrips = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "web-card flex flex-col items-center gap-3 p-10 text-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { className: "h-8 w-8 text-[var(--web-muted)]" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-[var(--web-brown-dark)]", children: "You haven't planned a day yet" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/trips/build", className: "web-btn-primary mt-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
      " Plan a new day"
    ] })
  ] });
  const web = /* @__PURE__ */ jsxRuntimeExports.jsxs(WebPageShell, { title: "Trips", headerExtra: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/trips/build", className: "web-btn-primary", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
    "Plan a new day"
  ] }), children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(WebSectionHeader, { title: "My trips" }),
      trips.length === 0 ? emptyTrips : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-4 md:grid-cols-2 xl:grid-cols-3", children: tripCards })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-12", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(WebSectionHeader, { title: "Ready-made plans" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid gap-4 md:grid-cols-2 xl:grid-cols-3", children: templateCards })
    ] })
  ] });
  const mobile = /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "flex items-center justify-between px-5 pt-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { children: /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold", children: "Trips" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/trips/build", className: "inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
        " New"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-6 space-y-3 px-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-lg font-bold", children: "My trips" }),
      trips.length === 0 ? emptyTrips : tripCards
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-8 space-y-3 px-4 pb-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-lg font-bold", children: "Ready-made plans" }),
      templateCards
    ] })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web, mobile });
}
function DeleteTripButton({
  title,
  onConfirm
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialog, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogTrigger, { asChild: true, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", "aria-label": `Delete ${title}`, className: "web-btn-ghost ml-auto !text-xs !text-red-700", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-3.5 w-3.5" }),
      " Delete"
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogContent, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogHeader, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogTitle, { children: [
          "Delete “",
          title,
          "”?"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogDescription, { children: "This trip and its stops will be removed." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(AlertDialogFooter, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogCancel, { children: "Keep it" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(AlertDialogAction, { onClick: onConfirm, className: "bg-red-600 text-white hover:bg-red-700", children: "Delete trip" })
      ] })
    ] })
  ] });
}
export {
  TripsIndexPage as component
};
