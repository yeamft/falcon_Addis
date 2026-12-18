import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { P as PlaceCard } from "./PlaceCard-DcYcZfen.mjs";
import { useAppStore, useI18n } from "./router-WmYntewz.mjs";
import { i as isRated } from "./rating-CNOjPgPm.mjs";
import { p as placePriceLabel } from "./pricing-aQ8NG905.mjs";
import { d as WebPageShell, w as webCard, R as ResponsiveLayout } from "./layout-CWyEVFAI.mjs";
import { u as usePlacesCatalog } from "./places-catalog-_5vlTjb0.mjs";
import "../_libs/sonner.mjs";
import { ay as Sparkles, ax as ShieldCheck, v as ChevronRight, az as Star } from "../_libs/lucide-react.mjs";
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
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
import "../_libs/radix-ui__react-avatar.mjs";
import "../_libs/@radix-ui/react-use-is-hydrated+[...].mjs";
import "../_libs/use-sync-external-store.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
function Stars({ rating }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-0.5", "aria-label": `${rating} out of 5`, children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
    Star,
    {
      className: `h-3 w-3 ${i < Math.round(rating) ? "fill-[var(--web-tan)] text-[var(--web-tan)]" : "text-[var(--web-border)]"}`
    },
    i
  )) });
}
function WebPlaceRow({ place }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(place.id);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "web-card web-card-hover group flex items-center gap-4 p-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Link,
      {
        to: "/places/$id",
        params: { id: place.id },
        className: "flex min-w-0 flex-1 items-center gap-4",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "img",
            {
              src: place.image,
              alt: "",
              className: "h-[4.5rem] w-[4.5rem] shrink-0 rounded-lg object-cover",
              loading: "lazy"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "truncate font-display text-[15px] font-bold text-[var(--web-brown-dark)]", children: place.name }),
              place.scoutVerified && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "web-badge web-badge-olive", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-3 w-3" }),
                "Verified"
              ] })
            ] }),
            isRated(place) ? /* @__PURE__ */ jsxRuntimeExports.jsx(Stars, { rating: place.rating }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold text-[var(--web-muted)]", children: "New · no reviews yet" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 text-xs text-[var(--web-muted)]", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium text-[var(--web-brown)]", children: placePriceLabel(place) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mx-1.5 text-[var(--web-border)]", children: "·" }),
              place.neighborhood
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(ChevronRight, { className: "h-5 w-5 shrink-0 text-[var(--web-border)] transition group-hover:text-[var(--web-tan)]" })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "button",
      {
        type: "button",
        onClick: (e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleSave(place.id);
        },
        className: saved ? "web-btn-primary !px-3 !py-2 !text-xs" : "web-btn-secondary !px-3 !py-2 !text-xs",
        children: saved ? "Saved" : "Save"
      }
    )
  ] });
}
function getForYouFeed(places, user, hour) {
  let scored = places.map((p) => {
    let score = p.rating * 10;
    if (user?.neighborhood === p.neighborhood) score += 15;
    if (user?.preferences.interests.some((i) => p.tags.includes(i))) score += 20;
    if (hour >= 17 && p.tags.includes("rooftop")) score += 10;
    if (hour < 12 && (p.type === "cafe" || p.tags.includes("breakfast"))) score += 12;
    if (p.scoutVerified && p.verifiedAgo.includes("hour")) score += 8;
    return { place: p, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.place);
}
function getContextualSuggestion(hour, isFasting) {
  if (isFasting) return "Fasting hours — we've prioritized quiet cafés and early dinners.";
  if (hour < 11) return "Morning pick: specialty coffee and brunch spots near you.";
  if (hour < 17) return "Afternoon: hidden courtyards and cultural lunch spots.";
  if (hour < 21) return "Evening: rooftops and live music starting soon.";
  return "Late night: lounges and events open late.";
}
function ForYouPage() {
  const {
    user
  } = useAppStore();
  const {
    t
  } = useI18n();
  const {
    destinations
  } = usePlacesCatalog();
  const hour = (/* @__PURE__ */ new Date()).getHours();
  const feed = getForYouFeed(destinations, user, hour);
  const suggestion = getContextualSuggestion(hour, user?.preferences.fastingAware);
  const web = /* @__PURE__ */ jsxRuntimeExports.jsxs(WebPageShell, { title: t("forYou"), children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `${webCard} p-5 text-sm text-[var(--web-brown-dark)]`, children: suggestion }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-6 grid gap-3 lg:grid-cols-2", children: feed.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx(WebPlaceRow, { place: d }, d.id)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/trips/build", className: "mt-8 block rounded-full bg-primary py-3.5 text-center text-sm font-semibold text-primary-foreground hover:opacity-90", children: [
      t("buildTrip"),
      " →"
    ] })
  ] });
  const mobile = /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "px-5 pt-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "h-5 w-5 text-primary" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold", children: t("forYou") })
    ] }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mx-4 mt-4 rounded-2xl bg-accent p-4 text-sm text-accent-foreground", children: suggestion }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-4 grid grid-cols-2 gap-3 px-4 pb-6", children: feed.map((d) => /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceCard, { d }, d.id)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-4 pb-6", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/trips/build", className: "block rounded-2xl bg-primary p-4 text-center font-semibold text-primary-foreground", children: [
      t("buildTrip"),
      " →"
    ] }) })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web, mobile });
}
export {
  ForYouPage as component
};
