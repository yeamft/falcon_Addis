import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { u as useLocation, L as Link } from "../_libs/tanstack__react-router.mjs";
import { useI18n, useAppStore } from "./router-WmYntewz.mjs";
import { T as ThemeToggle } from "./layout-CWyEVFAI.mjs";
import { i as cn } from "./dropdown-menu-YJIo7UPg.mjs";
import { G as Compass, o as CalendarDays, a8 as Map, aq as Route, aJ as User, C as Calendar, ay as Sparkles, aA as Store, aw as Shield } from "../_libs/lucide-react.mjs";
const tabs = [
  { to: "/", labelKey: "discover", icon: Compass },
  { to: "/events", labelKey: "events", icon: CalendarDays },
  { to: "/map", labelKey: "map", icon: Map },
  { to: "/trips", labelKey: "trips", icon: Route },
  { to: "/profile", labelKey: "profile", icon: User }
];
function BottomNav() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("nav", { className: "sticky bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75 lg:hidden", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-5", children: tabs.map(({ to, labelKey, icon: Icon }) => {
      const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
      return /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Link,
        {
          to,
          "aria-current": active ? "page" : void 0,
          className: `flex flex-col items-center gap-1 pb-2 pt-2 text-[11px] font-medium transition-colors ${active ? "text-foreground" : "text-muted-foreground"}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "span",
              {
                className: `flex h-7 w-12 items-center justify-center rounded-full transition-colors ${active ? "bg-primary/15 text-primary" : ""}`,
                children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: `h-5 w-5 ${active ? "stroke-[2.25]" : ""}`, "aria-hidden": "true" })
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: active ? "font-semibold" : "", children: t(labelKey) })
          ]
        },
        to
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { height: "env(safe-area-inset-bottom)" } })
  ] });
}
const extraLinks = [
  { to: "/events", labelKey: "events", icon: Calendar },
  { to: "/scout", labelKey: "scout", icon: Sparkles }
];
function NavItem({
  to,
  label,
  icon: Icon,
  active
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    Link,
    {
      to,
      "aria-current": active ? "page" : void 0,
      className: cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active ? "bg-primary/12 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      ),
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-[1.125rem] w-[1.125rem]" }),
        label
      ]
    }
  );
}
function SideNav() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const { user } = useAppStore();
  const isActive = (to) => to === "/" ? pathname === "/" : pathname.startsWith(to);
  const roleLinks = [];
  if (user?.role === "business") roleLinks.push({ to: "/business", labelKey: "business", icon: Store });
  if (user?.role === "admin") roleLinks.push({ to: "/admin", labelKey: "admin", icon: Shield });
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border px-4 py-6 lg:flex", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to: "/", className: "flex items-center gap-2.5 px-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Compass, { className: "h-5 w-5" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block font-display text-base font-bold leading-none", children: t("appName") }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mt-1 block text-[11px] text-muted-foreground", children: t("tagline") })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { "aria-label": "Main", className: "mt-8 space-y-0.5", children: tabs.map(({ to, labelKey, icon }) => /* @__PURE__ */ jsxRuntimeExports.jsx(NavItem, { to, label: t(labelKey), icon, active: isActive(to) }, to)) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-6 border-t pt-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { "aria-label": "More", className: "space-y-0.5", children: [...extraLinks, ...roleLinks].map(({ to, labelKey, icon }) => /* @__PURE__ */ jsxRuntimeExports.jsx(NavItem, { to, label: t(labelKey), icon, active: isActive(to) }, to)) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-auto space-y-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Link,
        {
          to: "/scout",
          className: "block rounded-2xl border bg-secondary/50 p-4 transition-colors hover:bg-secondary",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display text-sm font-bold", children: "Become a Scout" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-1 text-xs leading-relaxed text-muted-foreground", children: "Earn TeleBirr rewards verifying places." })
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex items-center justify-end px-1", children: /* @__PURE__ */ jsxRuntimeExports.jsx(ThemeToggle, { className: "h-9 w-9 border-0 bg-secondary shadow-none" }) })
    ] })
  ] });
}
function AppShell({
  children,
  hideNav = false
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-auto flex min-h-dvh max-w-[1400px] lg:px-0", children: [
    !hideNav && /* @__PURE__ */ jsxRuntimeExports.jsx(SideNav, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "app-frame relative flex min-h-dvh flex-1 flex-col", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("main", { className: "flex-1 pb-2", children }),
      !hideNav && /* @__PURE__ */ jsxRuntimeExports.jsx(BottomNav, {})
    ] })
  ] });
}
export {
  AppShell as A
};
