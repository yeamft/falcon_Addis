import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { b as useQueryClient, a as useQuery } from "../_libs/tanstack__react-query.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { A as AccountPanel } from "./AccountPanel-C37LX7Wc.mjs";
import { M as ManageListingsPanel } from "./ManageListingsPanel-B6Nu-10B.mjs";
import { u as useOrganizations, O as OrgSwitcher, T as TeamManager } from "./TeamManager-4vZT_yHE.mjs";
import { b as useHashSection, P as PortalAccessGate, a as PortalDashboardShell } from "./use-hash-section-tsCbuFgO.mjs";
import { P as PriceManager } from "./PriceManager-CKzpLQWO.mjs";
import { S as Switch } from "./ListingFormDialog-BSMUqhug.mjs";
import { useAppStore, apiClient } from "./router-WmYntewz.mjs";
import { aA as Store, r as ChartColumn, ao as RadioTower, h as Banknote, aN as Users, au as Settings, N as Eye, ag as Navigation, x as CircleCheck, S as Gauge, aV as Zap, aS as Wifi, e as ArrowRight, T as Globe } from "../_libs/lucide-react.mjs";
import "../_runtime.mjs";
import "../_libs/tanstack__query-core.mjs";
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
import "./layout-CWyEVFAI.mjs";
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
import "./pricing-aQ8NG905.mjs";
import "./button-qvJpUJMM.mjs";
import "../_libs/class-variance-authority.mjs";
import "../_libs/cmdk.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "./dialog-B8x3ZpEH.mjs";
import "./AuthForm-FzsZA6cF.mjs";
import "./RoleLoginPanel-Bi8Qmo-1.mjs";
import "../_libs/radix-ui__react-switch.mjs";
import "../_libs/radix-ui__react-use-previous.mjs";
import "../_libs/radix-ui__react-label.mjs";
import "./visitor-info-Di2HtNxd.mjs";
const SECTIONS = ["#overview", "#live-status", "#venues", "#prices", "#team", "#account"];
const card = "rounded-2xl border border-[var(--pc-border)] bg-white";
const isVenue = (p) => p.kind !== "event" && !p.category.toLowerCase().includes("event");
function BusinessPage() {
  const {
    user,
    signOut,
    businessListings,
    updateBusinessListing,
    syncFromApi
  } = useAppStore();
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useHashSection(SECTIONS);
  const isBusiness = user?.role === "business";
  const orgs = useOrganizations();
  const orgId = orgs.active?.organizationId;
  const venuesQuery = useQuery({
    queryKey: ["my-venues", user?.id],
    queryFn: async () => (await apiClient.getMyPlaces()).places.filter(isVenue),
    enabled: isBusiness
  });
  const venues = reactExports.useMemo(() => (venuesQuery.data ?? []).filter((v) => !orgId || !v.organizationId || v.organizationId === orgId), [venuesQuery.data, orgId]);
  const listings = reactExports.useMemo(() => businessListings.filter((l) => !orgId || !l.organizationId || l.organizationId === orgId), [businessListings, orgId]);
  const [venueId, setVenueId] = reactExports.useState(null);
  const listing = listings.find((l) => l.placeId === venueId) ?? listings[0];
  const venue = venues.find((v) => v.id === listing?.placeId);
  reactExports.useEffect(() => {
    if (listing && listing.placeId !== venueId) setVenueId(listing.placeId);
  }, [listing, venueId]);
  if (!isBusiness) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(PortalAccessGate, { brand: "Business", title: "Business dashboard", description: "Manage your venues, prices, live status and team.", loginTo: "/login", loginLabel: "Sign in", icon: Store });
  }
  const totals = listings.reduce((acc, l) => ({
    views: acc.views + l.views,
    navigations: acc.navigations + l.navigations,
    checkIns: acc.checkIns + l.checkIns
  }), {
    views: 0,
    navigations: 0,
    checkIns: 0
  });
  const conversion = totals.views > 0 ? Math.round(totals.navigations / totals.views * 100) : 0;
  const pendingVenues = venues.filter((v) => v.status === "pending").length;
  const unpricedVenues = venues.filter((v) => !(v.prices?.length ?? 0)).length;
  const navItems = [{
    label: "Overview",
    href: "#overview",
    icon: ChartColumn
  }, {
    label: "Live status",
    href: "#live-status",
    icon: RadioTower
  }, {
    label: "Venues",
    href: "#venues",
    icon: Store,
    badge: pendingVenues
  }, {
    label: "Prices",
    href: "#prices",
    icon: Banknote,
    badge: unpricedVenues
  }, {
    label: "Team",
    href: "#team",
    icon: Users
  }, {
    label: "Account",
    href: "#account",
    icon: Settings
  }];
  const current = navItems.find((n) => n.href === activeSection) ?? navItems[0];
  const handleSignOut = () => {
    signOut();
    toast.success("Signed out");
  };
  const refreshVenues = () => {
    void queryClient.invalidateQueries({
      queryKey: ["my-venues"]
    });
    void queryClient.invalidateQueries({
      queryKey: ["places-catalog"]
    });
    void syncFromApi();
  };
  const venuePicker = listings.length > 1 ? /* @__PURE__ */ jsxRuntimeExports.jsx("select", { value: listing?.placeId, onChange: (e) => setVenueId(e.target.value), "aria-label": "Venue", className: "h-10 rounded-xl border border-[var(--pc-border)] bg-white px-3 text-sm font-medium", children: listings.map((l) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: l.placeId, children: venues.find((v) => v.id === l.placeId)?.name ?? l.placeId }, l.placeId)) }) : null;
  const overview = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "grid grid-cols-2 gap-3 lg:grid-cols-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Profile views", value: totals.views, icon: Eye }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Directions started", value: totals.navigations, icon: Navigation }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Check-ins", value: totals.checkIns, icon: CircleCheck }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Views → directions", value: `${conversion}%`, icon: Gauge })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} p-5`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold", children: "To do" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "mt-3 divide-y divide-[var(--pc-border-soft)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(TodoRow, { done: venues.length > 0, title: venues.length > 0 ? `${venues.length} venue${venues.length === 1 ? "" : "s"} listed` : "Add your first venue", onClick: () => setActiveSection("#venues") }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TodoRow, { done: venues.length > 0 && unpricedVenues === 0, title: unpricedVenues > 0 ? `${unpricedVenues} venue${unpricedVenues === 1 ? " has" : "s have"} no prices yet` : "Every venue has prices", detail: "Listings with prices show up in budget searches and trip plans.", onClick: () => setActiveSection("#prices") }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TodoRow, { done: pendingVenues === 0, title: pendingVenues > 0 ? `${pendingVenues} venue${pendingVenues === 1 ? "" : "s"} waiting for review` : "Nothing waiting for review", onClick: () => setActiveSection("#venues") }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TodoRow, { done: !!listing, title: listing ? `Live status: ${listing.isOpen ? "open" : "closed"}, ${listing.crowd}` : "Set your live status", detail: "Update it when things change so visitors aren't surprised.", onClick: () => setActiveSection("#live-status") })
      ] })
    ] }),
    listings.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} overflow-x-auto p-5`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold", children: "By venue" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("table", { className: "mt-3 w-full min-w-[32rem] text-sm", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("thead", { className: "text-left text-xs text-[var(--pc-text-3)]", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2 font-medium", children: "Venue" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2 text-right font-medium", children: "Views" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2 text-right font-medium", children: "Directions" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2 text-right font-medium", children: "Check-ins" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("th", { className: "py-2 text-right font-medium", children: "Status" })
        ] }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("tbody", { className: "divide-y divide-[var(--pc-border-soft)]", children: listings.map((l) => {
          const v = venues.find((x) => x.id === l.placeId);
          return /* @__PURE__ */ jsxRuntimeExports.jsxs("tr", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2.5 font-medium", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/places/$id", params: {
              id: l.placeId
            }, className: "hover:text-primary", children: v?.name ?? l.placeId }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2.5 text-right tabular-nums", children: l.views.toLocaleString() }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2.5 text-right tabular-nums", children: l.navigations.toLocaleString() }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2.5 text-right tabular-nums", children: l.checkIns.toLocaleString() }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("td", { className: "py-2.5 text-right", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `rounded-full px-2 py-0.5 text-xs font-semibold ${l.isOpen ? "bg-[#e9f5ef] text-[#2f7d62]" : "bg-[var(--pc-hover)] text-[var(--pc-text-2)]"}`, children: l.isOpen ? "Open" : "Closed" }) })
          ] }, l.placeId);
        }) })
      ] })
    ] })
  ] });
  const update = (patch) => {
    if (!listing) return;
    if (!orgs.canEdit) {
      toast.error("Your role can't change live status");
      return;
    }
    updateBusinessListing(listing.placeId, patch);
    toast.success("Live status updated");
  };
  const liveStatus = !listing ? /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { title: "No venue yet", detail: "Add a venue to set whether it's open, how busy it is, and power and Wi-Fi.", action: () => setActiveSection("#venues"), actionLabel: "Add a venue" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-3", children: [
      venuePicker,
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${card} flex items-center justify-between gap-4 p-5`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: "Open now" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--pc-text-3)]", children: "Shown on your listing straight away." })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Switch, { checked: listing.isOpen, onCheckedChange: (v) => update({
          isOpen: v
        }), disabled: !orgs.canEdit })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-3 md:grid-cols-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Choice, { label: "How busy", icon: Users, value: listing.crowd, options: [["quiet", "Quiet"], ["lively", "Lively"], ["packed", "Packed"]], onChange: (v) => update({
          crowd: v
        }), disabled: !orgs.canEdit }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Choice, { label: "Power", icon: Zap, value: listing.powerStatus, options: [["on", "On"], ["off", "Off (outage)"], ["unknown", "Not sure"]], onChange: (v) => update({
          powerStatus: v
        }), disabled: !orgs.canEdit }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Choice, { label: "Wi-Fi", icon: Wifi, value: listing.wifiStatus, options: [["on", "Working"], ["off", "Down"], ["unknown", "Not sure"]], onChange: (v) => update({
          wifiStatus: v
        }), disabled: !orgs.canEdit })
      ] })
    ] }),
    venue && /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/places/$id", params: {
      id: venue.id
    }, className: `${card} block p-5 transition hover:border-primary/40`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--pc-text-3)]", children: "Public listing" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 font-semibold", children: venue.name }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-[var(--pc-text-3)]", children: [
        venue.neighborhood,
        " · ",
        venue.category
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary", children: [
        "View as a visitor ",
        /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-4 w-4" })
      ] })
    ] })
  ] });
  const sections = {
    "#overview": overview,
    "#live-status": liveStatus,
    "#venues": /* @__PURE__ */ jsxRuntimeExports.jsx(ManageListingsPanel, { mode: "business", role: "business", variant: "web", onChanged: refreshVenues }),
    "#prices": /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `${card} p-5`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(PriceManager, { places: venues, readOnly: !orgs.canEdit }) }),
    "#team": orgs.active ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `${card} p-5`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(TeamManager, { org: orgs.active }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Empty, { title: "No organization", detail: "Your account isn't part of a business organization yet. An admin sets this up when approving your application." }),
    "#account": /* @__PURE__ */ jsxRuntimeExports.jsx(AccountPanel, { onSignOut: handleSignOut })
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(PortalDashboardShell, { brand: "Business", title: activeSection === "#overview" ? `Hi, ${user.name.split(" ")[0]}` : current.label, subtitle: orgs.active?.name, userName: user.name, userEmail: user.email, icon: Store, navItems, activeHref: activeSection, onNavigate: (item) => setActiveSection(item.href), onSignOut: handleSignOut, sidebarTheme: "light", sidebarFooter: [{
    label: "Back to site",
    to: "/",
    icon: Globe
  }], actions: /* @__PURE__ */ jsxRuntimeExports.jsx(OrgSwitcher, { orgs }), children: sections[activeSection] });
}
function Stat({
  label,
  value,
  icon: Icon
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${card} flex items-center gap-3 p-4`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-5 w-5" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-semibold tabular-nums", children: typeof value === "number" ? value.toLocaleString() : value }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--pc-text-2)]", children: label })
    ] })
  ] });
}
function TodoRow({
  done,
  title,
  detail,
  onClick
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick, className: "flex w-full items-center gap-3 py-3 text-left", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `grid h-6 w-6 shrink-0 place-items-center rounded-full ${done ? "bg-[#e9f5ef] text-[#2f7d62]" : "bg-[#fbf3e4] text-[#a97620]"}`, children: done ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheck, { className: "h-4 w-4" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "h-2 w-2 rounded-full bg-current" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 flex-1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-sm font-medium", children: title }),
      detail && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block text-xs text-[var(--pc-text-3)]", children: detail })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-4 w-4 text-[var(--pc-text-3)]" })
  ] }) });
}
function Choice({
  label,
  icon: Icon,
  value,
  options,
  onChange,
  disabled
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${card} p-4`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--pc-text-3)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-4 w-4" }),
      " ",
      label
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex gap-1 rounded-lg bg-[var(--pc-hover)] p-1", children: options.map(([v, text]) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", disabled, onClick: () => onChange(v), "aria-pressed": value === v, className: `flex-1 rounded-md px-2 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${value === v ? "bg-white shadow-sm" : "text-[var(--pc-text-2)]"}`, children: text }, v)) })
  ] });
}
function Empty({
  title,
  detail,
  action,
  actionLabel
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${card} flex flex-col items-center gap-2 p-10 text-center`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold", children: title }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "max-w-md text-sm text-[var(--pc-text-3)]", children: detail }),
    action && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: action, className: "mt-2 font-semibold text-primary", children: [
      actionLabel,
      " →"
    ] })
  ] });
}
export {
  BusinessPage as component
};
