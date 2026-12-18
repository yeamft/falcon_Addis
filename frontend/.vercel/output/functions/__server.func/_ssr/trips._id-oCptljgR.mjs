import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { R as ResponsiveLayout, d as WebPageShell } from "./layout-CWyEVFAI.mjs";
import { Route$2 as Route$1, useAppStore } from "./router-WmYntewz.mjs";
import { u as usePlacesCatalog } from "./places-catalog-_5vlTjb0.mjs";
import { h as formatRange } from "./pricing-aQ8NG905.mjs";
import { a as estimateTrip, w as withCostDefaults } from "./trip-cost-vuQz_wOO.mjs";
import "../_libs/sonner.mjs";
import { ag as Navigation } from "../_libs/lucide-react.mjs";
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
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
function TripDetailPage() {
  const {
    id
  } = Route$1.useParams();
  const {
    trips
  } = useAppStore();
  const {
    getById
  } = usePlacesCatalog();
  const trip = trips.find((t) => t.id === id);
  if (!trip) {
    const notFound = /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "p-8 text-center text-muted-foreground", children: "Trip not found" });
    return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web: /* @__PURE__ */ jsxRuntimeExports.jsxs(WebPageShell, { title: "Trip not found", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[var(--web-muted)]", children: "This trip may have been deleted." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/trips", className: "mt-4 inline-block text-[var(--web-tan)]", children: "← Back to trips" })
    ] }), mobile: /* @__PURE__ */ jsxRuntimeExports.jsx(AppShell, { children: notFound }) });
  }
  const places = [...trip.stops].sort((a, b) => a.order - b.order).map((stop) => getById(stop.placeId)).filter((p) => Boolean(p));
  const cost = estimateTrip(places, withCostDefaults(trip.costSettings));
  const summary = `${trip.stops.length} stop${trip.stops.length === 1 ? "" : "s"} · about ${formatRange(cost.total)} for ${cost.people} ${cost.people === 1 ? "person" : "people"}, including transport`;
  const first = places[0];
  const directions = first ? /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/map", search: {
    to: first.id
  }, className: "inline-flex w-full max-w-md items-center justify-center gap-2 rounded-full bg-primary py-3 font-semibold text-primary-foreground", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Navigation, { className: "h-4 w-4" }),
    "Directions to first stop"
  ] }) : null;
  const stopItems = places.map((place, i) => {
    const stopCost = cost.stops[i];
    return /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-border", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary", children: i + 1 }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: place.image, alt: "", className: "hidden h-16 w-16 rounded-xl object-cover sm:block" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/places/$id", params: {
          id: place.id
        }, className: "block truncate font-semibold hover:underline", children: place.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-sm text-muted-foreground", children: place.neighborhood })
      ] }),
      stopCost && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "shrink-0 text-right", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold", children: formatRange(stopCost) }),
        stopCost.basis === "estimate" && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[11px] text-muted-foreground", children: "rough estimate" })
      ] })
    ] }, place.id);
  });
  const body = /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    places.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-2xl bg-card p-6 text-center text-sm text-muted-foreground ring-1 ring-border", children: "This trip has no stops yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "space-y-3", children: stopItems }),
    places.length > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-4 text-sm text-muted-foreground", children: [
      "Transport between stops: about ",
      formatRange(cost.transport),
      " by ride-hailing."
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-xs text-muted-foreground", children: "Prices are estimates and may be out of date. Bring cash and TeleBirr." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-6", children: directions })
  ] });
  const web = /* @__PURE__ */ jsxRuntimeExports.jsxs(WebPageShell, { title: trip.title, breadcrumb: [{
    label: "Trips",
    to: "/trips"
  }, {
    label: trip.title
  }], children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-6 text-sm text-[var(--web-muted)]", children: summary }),
    body
  ] });
  const mobile = /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "px-5 pt-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold", children: trip.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: summary })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 pb-8 pt-4", children: body })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web, mobile });
}
export {
  TripDetailPage as component
};
