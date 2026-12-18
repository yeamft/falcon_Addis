import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { N as Navigate, L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { b as useHashSection, P as PortalAccessGate, a as PortalDashboardShell } from "./use-hash-section-tsCbuFgO.mjs";
import { A as AccountPanel } from "./AccountPanel-C37LX7Wc.mjs";
import { useAppStore } from "./router-WmYntewz.mjs";
import { d as dashboardPathFor } from "./dashboard-routes-CUIWJPi0.mjs";
import { u as usePlacesCatalog } from "./places-catalog-_5vlTjb0.mjs";
import { h as formatRange } from "./pricing-aQ8NG905.mjs";
import { a as estimateTrip, w as withCostDefaults } from "./trip-cost-vuQz_wOO.mjs";
import { i as isRated } from "./rating-CNOjPgPm.mjs";
import { aJ as User, W as House, aq as Route, j as Bookmark, U as History, i as Bell, au as Settings, a9 as MapPin, o as CalendarDays, a8 as Map, e as ArrowRight, m as CalendarCheck, az as Star, T as Globe, G as Compass } from "../_libs/lucide-react.mjs";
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
import "../_libs/cmdk.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/radix-ui__react-id.mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/@radix-ui/react-use-controllable-state+[...].mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-focus-scope.mjs";
import "../_libs/radix-ui__react-portal.mjs";
import "../_libs/radix-ui__react-presence.mjs";
import "../_libs/radix-ui__react-focus-guards.mjs";
import "../_libs/react-remove-scroll.mjs";
import "tslib";
import "../_libs/react-remove-scroll-bar.mjs";
import "../_libs/react-style-singleton.mjs";
import "../_libs/get-nonce.mjs";
import "../_libs/use-sidecar.mjs";
import "../_libs/use-callback-ref.mjs";
import "../_libs/aria-hidden.mjs";
import "./dropdown-menu-YJIo7UPg.mjs";
import "../_libs/radix-ui__react-tooltip.mjs";
import "../_libs/radix-ui__react-popper.mjs";
import "../_libs/floating-ui__react-dom.mjs";
import "../_libs/floating-ui__dom.mjs";
import "../_libs/floating-ui__core.mjs";
import "../_libs/floating-ui__utils.mjs";
import "../_libs/radix-ui__react-arrow.mjs";
import "../_libs/radix-ui__react-use-size.mjs";
import "../_libs/@radix-ui/react-visually-hidden+[...].mjs";
import "../_libs/radix-ui__react-dropdown-menu.mjs";
import "../_libs/radix-ui__react-menu.mjs";
import "../_libs/radix-ui__react-collection.mjs";
import "../_libs/radix-ui__react-direction.mjs";
import "../_libs/radix-ui__react-roving-focus.mjs";
import "../_libs/clsx.mjs";
import "../_libs/tailwind-merge.mjs";
import "./dialog-B8x3ZpEH.mjs";
import "../_libs/class-variance-authority.mjs";
import "./AuthForm-FzsZA6cF.mjs";
import "./RoleLoginPanel-Bi8Qmo-1.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
const card = "rounded-2xl border border-[var(--pc-border)] bg-white";
const SIDEBAR_FOOTER = [{
  label: "Back to site",
  to: "/",
  icon: Globe
}];
const SECTIONS = ["#home", "#trips", "#saved", "#activity", "#notifications", "#account"];
const QUICK_ACTIONS = [{
  to: "/trips/build",
  label: "Plan a day",
  icon: Route,
  tint: "bg-primary/10 text-primary"
}, {
  to: "/places",
  label: "Find places",
  icon: MapPin,
  tint: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
}, {
  to: "/events",
  label: "What's on",
  icon: CalendarDays,
  tint: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
}, {
  to: "/map",
  label: "Open map",
  icon: Map,
  tint: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400"
}];
function formatDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString(void 0, {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}
function UserDashboardPage() {
  const {
    user,
    signOut,
    trips,
    savedPlaceIds,
    recentPlaceIds,
    checkIns,
    reviews,
    notifications,
    toggleSave,
    markNotificationRead
  } = useAppStore();
  const {
    getById
  } = usePlacesCatalog();
  const [activeSection, setActiveSection] = useHashSection(SECTIONS);
  if (!user) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(PortalAccessGate, { brand: "Traveler", title: "Your dashboard", description: "Sign in to see your trips and saved places.", loginTo: "/login", loginLabel: "Sign in", icon: User });
  }
  if (user.role !== "customer") return /* @__PURE__ */ jsxRuntimeExports.jsx(Navigate, { to: dashboardPathFor(user.role), replace: true });
  const saved = savedPlaceIds.map(getById).filter((d) => Boolean(d));
  const recent = recentPlaceIds.map(getById).filter((d) => Boolean(d)).slice(0, 4);
  const unread = notifications.filter((n) => !n.read);
  const sortedTrips = [...trips].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const firstName = user.name.split(" ")[0];
  const navItems = [{
    label: "Home",
    href: "#home",
    icon: House
  }, {
    label: "My trips",
    href: "#trips",
    icon: Route
  }, {
    label: "Saved places",
    href: "#saved",
    icon: Bookmark
  }, {
    label: "Activity",
    href: "#activity",
    icon: History
  }, {
    label: "Notifications",
    href: "#notifications",
    icon: Bell,
    badge: unread.length
  }, {
    label: "Account",
    href: "#account",
    icon: Settings
  }];
  const activity = [...checkIns.map((c) => ({
    kind: "check-in",
    placeId: c.placeId,
    text: c.note || "",
    createdAt: c.createdAt
  })), ...reviews.map((r) => ({
    kind: "review",
    placeId: r.placeId,
    text: `${"★".repeat(Math.round(r.rating))} ${r.text}`,
    createdAt: r.createdAt
  }))].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const handleSignOut = () => {
    signOut();
    toast.success("Signed out");
  };
  const latestTrip = sortedTrips[0];
  const home = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("section", { "aria-label": "Quick actions", className: "grid grid-cols-2 gap-3 lg:grid-cols-4", children: QUICK_ACTIONS.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: a.to, className: `${card} group flex items-center gap-3 p-4 transition hover:border-primary/40 hover:shadow-sm`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `grid h-11 w-11 shrink-0 place-items-center rounded-xl ${a.tint}`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(a.icon, { className: "h-5 w-5" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-1 text-[15px] font-semibold", children: a.label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "hidden h-4 w-4 text-[var(--pc-text-3)] sm:block transition group-hover:translate-x-0.5 group-hover:text-primary" })
    ] }, a.to)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${card} p-5`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionHeader, { title: "Continue planning", onMore: trips.length > 1 ? () => setActiveSection("#trips") : void 0 }),
        latestTrip ? /* @__PURE__ */ jsxRuntimeExports.jsx(TripCard, { trip: latestTrip, getById }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { text: "No trips yet", to: "/trips/build", cta: "Plan a day" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${card} p-5`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(SectionHeader, { title: "Your numbers" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Trips", value: trips.length, icon: Route, onClick: () => setActiveSection("#trips") }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Saved", value: saved.length, icon: Bookmark, onClick: () => setActiveSection("#saved") }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Check-ins", value: checkIns.length, icon: CalendarCheck, onClick: () => setActiveSection("#activity") }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Reviews", value: reviews.length, icon: Star, onClick: () => setActiveSection("#activity") })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} p-5`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(SectionHeader, { title: "Saved places", onMore: saved.length > 4 ? () => setActiveSection("#saved") : void 0 }),
      saved.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { text: "Nothing saved yet", to: "/places", cta: "Find places" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceTiles, { places: saved.slice(0, 4) })
    ] }),
    recent.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} p-5`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(SectionHeader, { title: "Recently viewed" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(PlaceTiles, { places: recent })
    ] })
  ] });
  const tripsSection = /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} p-5`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SectionHeader, { title: `My trips (${trips.length})` }),
    sortedTrips.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { text: "No trips yet", to: "/trips/build", cta: "Plan a day" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-4 grid gap-3 md:grid-cols-2", children: sortedTrips.map((trip) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(TripCard, { trip, getById }) }, trip.id)) })
  ] });
  const savedSection = /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} p-5`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SectionHeader, { title: `Saved places (${saved.length})` }),
    saved.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { text: "Nothing saved yet", to: "/places", cta: "Find places" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3", children: saved.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-3 rounded-xl border border-[var(--pc-border-soft)] p-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: p.image, alt: "", className: "h-16 w-16 shrink-0 rounded-lg object-cover" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/places/$id", params: {
          id: p.id
        }, className: "block truncate font-semibold hover:text-primary", children: p.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "truncate text-xs text-[var(--pc-text-3)]", children: [
          p.neighborhood,
          " · ",
          isRated(p) ? `★ ${p.rating.toFixed(1)}` : "New"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex gap-4 text-xs font-semibold", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/map", search: {
            to: p.id
          }, className: "text-primary", children: "Directions" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => {
            toggleSave(p.id);
            toast.success(`Removed ${p.name}`);
          }, className: "text-[var(--pc-text-3)] hover:text-[var(--pc-text)]", children: "Remove" })
        ] })
      ] })
    ] }, p.id)) })
  ] });
  const activitySection = /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} p-5`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SectionHeader, { title: "Activity" }),
    activity.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { text: "No check-ins or reviews yet", to: "/places", cta: "Find places" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "mt-4 space-y-3", children: activity.map((a, i) => {
      const place = getById(a.placeId);
      const Icon = a.kind === "review" ? Star : CalendarCheck;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-4 w-4" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1 border-b border-[var(--pc-border-soft)] pb-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
            a.kind === "review" ? "Reviewed " : "Checked in at ",
            place ? /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/places/$id", params: {
              id: place.id
            }, className: "font-semibold text-primary", children: place.name }) : "a place"
          ] }),
          a.text && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-0.5 line-clamp-2 text-xs text-[var(--pc-text-2)]", children: a.text }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-[var(--pc-text-3)]", children: formatDate(a.createdAt) })
        ] })
      ] }, `${a.kind}-${a.placeId}-${i}`);
    }) })
  ] });
  const notificationsSection = /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} p-5`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(SectionHeader, { title: "Notifications", action: unread.length > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => unread.forEach((n) => markNotificationRead(n.id)), className: "text-xs font-semibold text-primary", children: "Mark all read" }) : void 0 }),
    notifications.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-4 text-[var(--pc-text-3)]", children: "You're all caught up." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-4 space-y-2", children: notifications.map((n) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: `flex items-start gap-3 rounded-xl p-3 ${n.read ? "" : "bg-primary/5"}`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-primary"}`, "aria-label": n.read ? void 0 : "Unread" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: n.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[var(--pc-text-2)]", children: n.body }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs text-[var(--pc-text-3)]", children: formatDate(n.createdAt) })
      ] }),
      !n.read && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => markNotificationRead(n.id), className: "shrink-0 text-xs font-semibold text-primary", children: "Mark read" })
    ] }, n.id)) })
  ] });
  const sections = {
    "#home": home,
    "#trips": tripsSection,
    "#saved": savedSection,
    "#activity": activitySection,
    "#notifications": notificationsSection,
    "#account": /* @__PURE__ */ jsxRuntimeExports.jsx(AccountPanel, { onSignOut: handleSignOut })
  };
  const current = navItems.find((n) => n.href === activeSection) ?? navItems[0];
  return /* @__PURE__ */ jsxRuntimeExports.jsx(PortalDashboardShell, { brand: "Traveler", title: activeSection === "#home" ? `Hi, ${firstName}` : current.label, userName: user.name, userEmail: user.email, icon: Compass, navItems, activeHref: activeSection, onNavigate: (item) => setActiveSection(item.href), onSignOut: handleSignOut, sidebarTheme: "light", sidebarFooter: SIDEBAR_FOOTER, children: sections[activeSection] });
}
function TripCard({
  trip,
  getById
}) {
  const places = [...trip.stops].sort((a, b) => a.order - b.order).map((stop) => getById(stop.placeId)).filter((p) => Boolean(p));
  const cost = places.length > 0 ? estimateTrip(places, withCostDefaults(trip.costSettings)) : null;
  const first = places[0];
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/trips/$id", params: {
    id: trip.id
  }, className: "mt-4 flex gap-4 rounded-xl border border-[var(--pc-border-soft)] p-3 transition hover:border-primary/40", children: [
    first ? /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: first.image, alt: "", className: "h-20 w-20 shrink-0 rounded-lg object-cover" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-20 w-20 shrink-0 place-items-center rounded-lg bg-[var(--pc-hover)]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Route, { className: "h-6 w-6 text-[var(--pc-text-3)]" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-[15px] font-semibold", children: trip.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-0.5 truncate text-xs text-[var(--pc-text-3)]", children: places.length === 0 ? "No stops yet" : places.map((p) => p.name).join(" → ") }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-[var(--pc-text-2)]", children: [
          trip.stops.length,
          " stop",
          trip.stops.length === 1 ? "" : "s"
        ] }),
        cost && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary", children: [
          "≈ ",
          formatRange(cost.total)
        ] })
      ] })
    ] })
  ] });
}
function PlaceTiles({
  places
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4", children: places.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/places/$id", params: {
    id: p.id
  }, className: "group block", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: p.image, alt: "", className: "aspect-[4/3] w-full rounded-xl object-cover transition group-hover:brightness-95" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 truncate font-semibold group-hover:text-primary", children: p.name }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-xs text-[var(--pc-text-3)]", children: p.neighborhood })
  ] }) }, p.id)) });
}
function Stat({
  label,
  value,
  icon: Icon,
  onClick
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick, className: "rounded-xl bg-[var(--pc-bg)] p-3 text-left transition hover:bg-primary/5", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-4 w-4 text-primary" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-2xl font-semibold tabular-nums", children: value }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--pc-text-2)]", children: label })
  ] });
}
function SectionHeader({
  title,
  onMore,
  action
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold", children: title }),
    action,
    onMore && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: onMore, className: "text-xs font-semibold text-primary", children: "See all" })
  ] });
}
function Empty({
  text,
  to,
  cta
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--pc-border)] p-6 text-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[var(--pc-text-3)]", children: text }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to, className: "font-semibold text-primary", children: [
      cta,
      " →"
    ] })
  ] });
}
export {
  UserDashboardPage as component
};
