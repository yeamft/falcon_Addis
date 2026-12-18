import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { b as useQueryClient, a as useQuery } from "../_libs/tanstack__react-query.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { A as AccountPanel } from "./AccountPanel-C37LX7Wc.mjs";
import { M as ManageListingsPanel } from "./ManageListingsPanel-B6Nu-10B.mjs";
import { u as useOrganizations, T as TeamManager, O as OrgSwitcher } from "./TeamManager-4vZT_yHE.mjs";
import { P as PriceManager } from "./PriceManager-CKzpLQWO.mjs";
import { b as useHashSection, P as PortalAccessGate, a as PortalDashboardShell } from "./use-hash-section-tsCbuFgO.mjs";
import { useAppStore, apiClient } from "./router-WmYntewz.mjs";
import { C as Calendar, r as ChartColumn, aD as Ticket, aN as Users, au as Settings, x as CircleCheck, E as Clock, n as CalendarClock, T as Globe, e as ArrowRight, an as Plus } from "../_libs/lucide-react.mjs";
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
import "./ListingFormDialog-BSMUqhug.mjs";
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
import "./button-qvJpUJMM.mjs";
import "../_libs/class-variance-authority.mjs";
import "./dialog-B8x3ZpEH.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "../_libs/radix-ui__react-switch.mjs";
import "../_libs/radix-ui__react-use-previous.mjs";
import "./pricing-aQ8NG905.mjs";
import "../_libs/radix-ui__react-label.mjs";
import "./visitor-info-Di2HtNxd.mjs";
import "./layout-CWyEVFAI.mjs";
import "../_libs/radix-ui__react-avatar.mjs";
import "../_libs/@radix-ui/react-use-is-hydrated+[...].mjs";
import "../_libs/use-sync-external-store.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
import "../_libs/cmdk.mjs";
import "./AuthForm-FzsZA6cF.mjs";
import "./RoleLoginPanel-Bi8Qmo-1.mjs";
const SECTIONS = ["#overview", "#events", "#tickets", "#team", "#account"];
const card = "rounded-2xl border border-[var(--pc-border)] bg-white";
const isEvent = (p) => p.kind === "event" || p.category.toLowerCase().includes("event");
function OrganizerPage() {
  const {
    user,
    signOut
  } = useAppStore();
  const queryClient = useQueryClient();
  const [activeSection, setActiveSection] = useHashSection(SECTIONS);
  const isOrganizer = user?.role === "organizer";
  const orgs = useOrganizations();
  const {
    data: events = [],
    isLoading
  } = useQuery({
    queryKey: ["my-events", user?.id],
    queryFn: async () => (await apiClient.getMyPlaces()).places.filter(isEvent),
    enabled: isOrganizer
  });
  if (!isOrganizer) {
    return /* @__PURE__ */ jsxRuntimeExports.jsx(PortalAccessGate, { brand: "Organizer", title: "Organizer dashboard", description: "Sign in to manage your events.", loginTo: "/login", loginLabel: "Sign in", icon: Calendar });
  }
  const published = events.filter((e) => e.status !== "pending");
  const pending = events.filter((e) => e.status === "pending");
  const navItems = [{
    label: "Overview",
    href: "#overview",
    icon: ChartColumn
  }, {
    label: "My events",
    href: "#events",
    icon: Calendar,
    badge: pending.length
  }, {
    label: "Tickets & prices",
    href: "#tickets",
    icon: Ticket
  }, {
    label: "Team",
    href: "#team",
    icon: Users
  }, {
    label: "Account",
    href: "#account",
    icon: Settings
  }];
  const handleSignOut = () => {
    signOut();
    toast.success("Signed out");
  };
  const overview = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "grid grid-cols-1 gap-3 sm:grid-cols-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "All events", value: events.length, icon: Calendar }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Live on the site", value: published.length, icon: CircleCheck }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Stat, { label: "Waiting for review", value: pending.length, icon: Clock })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} p-5`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold", children: "Your events" }),
        events.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setActiveSection("#events"), className: "text-xs font-semibold text-primary", children: "Manage" })
      ] }),
      isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-4 text-[var(--pc-text-3)]", children: "Loading…" }) : events.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-[var(--pc-border)] p-8 text-center", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-[var(--pc-text-3)]", children: "No events yet" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setActiveSection("#events"), className: "font-semibold text-primary", children: "Add your first event →" })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-4 divide-y divide-[var(--pc-border-soft)]", children: events.slice(0, 6).map((e) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-3 py-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(CalendarClock, { className: "h-5 w-5" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate font-semibold", children: e.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-xs text-[var(--pc-text-3)]", children: [e.eventDate, e.neighborhood, e.eventPrice].filter(Boolean).join(" · ") })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: `shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${e.status === "pending" ? "bg-[#fbf3e4] text-[#a97620]" : "bg-[#e9f5ef] text-[#2f7d62]"}`, children: e.status === "pending" ? "In review" : "Live" })
      ] }, e.id)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/events", className: `${card} flex items-center gap-3 p-4 transition hover:border-primary/40`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--pc-hover)]", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Globe, { className: "h-5 w-5 text-[var(--pc-text-2)]" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex-1 font-semibold", children: "See the public events page" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowRight, { className: "h-4 w-4 text-[var(--pc-text-3)]" })
    ] })
  ] });
  const sections = {
    "#overview": overview,
    "#events": /* @__PURE__ */ jsxRuntimeExports.jsx(ManageListingsPanel, { mode: "organizer", role: "organizer", variant: "web", onChanged: () => void queryClient.invalidateQueries({
      queryKey: ["my-events"]
    }) }),
    "#tickets": /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `${card} p-5`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(PriceManager, { places: events, readOnly: !orgs.canEdit }) }),
    "#team": orgs.active ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `${card} p-5`, children: /* @__PURE__ */ jsxRuntimeExports.jsx(TeamManager, { org: orgs.active }) }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: `${card} p-10 text-center text-sm text-[var(--pc-text-3)]`, children: "Your account isn't part of an organizer team yet. An admin sets this up when approving your application." }),
    "#account": /* @__PURE__ */ jsxRuntimeExports.jsx(AccountPanel, { onSignOut: handleSignOut })
  };
  const current = navItems.find((n) => n.href === activeSection) ?? navItems[0];
  return /* @__PURE__ */ jsxRuntimeExports.jsx(PortalDashboardShell, { brand: "Organizer", title: activeSection === "#overview" ? `Hi, ${user.name.split(" ")[0]}` : current.label, userName: user.name, userEmail: user.email, icon: Calendar, navItems, activeHref: activeSection, onNavigate: (item) => setActiveSection(item.href), subtitle: orgs.active?.name, onSignOut: handleSignOut, sidebarTheme: "light", sidebarFooter: [{
    label: "Back to site",
    to: "/",
    icon: Globe
  }], actions: /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(OrgSwitcher, { orgs }),
    activeSection === "#overview" && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => setActiveSection("#events"), className: "inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:brightness-110", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }),
      " Add event"
    ] })
  ] }), children: sections[activeSection] });
}
function Stat({
  label,
  value,
  icon: Icon
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${card} flex items-center gap-3 p-4`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-5 w-5" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-2xl font-semibold tabular-nums", children: value }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-[var(--pc-text-2)]", children: label })
    ] })
  ] });
}
export {
  OrganizerPage as component
};
