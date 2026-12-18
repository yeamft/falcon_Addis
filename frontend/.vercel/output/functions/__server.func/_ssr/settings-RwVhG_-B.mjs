import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { w as webCard, T as ThemeToggle, d as WebPageShell, R as ResponsiveLayout } from "./layout-CWyEVFAI.mjs";
import { useAppStore, useI18n, ACCENT_PALETTES } from "./router-WmYntewz.mjs";
import "../_libs/sonner.mjs";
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
import "../_libs/lucide-react.mjs";
import "../_libs/radix-ui__react-avatar.mjs";
import "../_libs/@radix-ui/react-use-is-hydrated+[...].mjs";
import "../_libs/use-sync-external-store.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
const roles = ["customer", "scout", "business", "organizer", "admin"];
const portalLinks = [{
  to: "/admin",
  label: "Admin dashboard"
}, {
  to: "/business",
  label: "Business portal"
}, {
  to: "/organizer",
  label: "Event organizer portal"
}, {
  to: "/scout",
  label: "Scout hub"
}];
function SettingsPage() {
  const {
    theme,
    setTheme,
    accentPalette,
    setAccentPalette,
    user,
    updatePreferences,
    setRole
  } = useAppStore();
  const {
    t
  } = useI18n();
  const sections = /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${webCard} p-5`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase text-[var(--web-muted)]", children: t("accentColor") }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 flex flex-wrap gap-2", children: ACCENT_PALETTES.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setAccentPalette(a), className: `rounded-full px-4 py-2 text-xs font-semibold ${accentPalette === a ? "bg-primary text-primary-foreground" : "bg-[var(--web-bg)] text-[var(--web-brown-dark)] ring-1 ring-[var(--web-border)]"}`, children: t(`accents.${a}`) }, a)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${webCard} p-5`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase text-[var(--web-muted)]", children: t("theme") }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-4", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(ThemeToggle, { className: "h-11 w-11" }),
        ["light", "dark", "system"].map((th) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setTheme(th), className: `rounded-full px-4 py-2 text-sm font-semibold capitalize ${theme === th ? "bg-primary text-primary-foreground" : "bg-[var(--web-bg)] ring-1 ring-[var(--web-border)]"}`, children: th }, th))
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${webCard} p-5`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase text-[var(--web-muted)]", children: "Partner portals" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "mt-3 space-y-2", children: portalLinks.map(({
        to,
        label
      }) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs(Link, { to, className: "text-sm font-semibold text-[var(--web-tan)] hover:underline", children: [
        label,
        " →"
      ] }) }, to)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${webCard} p-5`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase text-[var(--web-muted)]", children: "Demo role" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 flex flex-wrap gap-2", children: roles.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setRole(r), className: `rounded-full px-4 py-1.5 text-xs font-semibold ${user?.role === r ? "bg-primary text-primary-foreground" : "bg-[var(--web-bg)] ring-1 ring-[var(--web-border)]"}`, children: t(`roles.${r}`) }, r)) })
    ] }),
    user && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${webCard} p-5`, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase text-[var(--web-muted)]", children: "Preferences" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "mt-3 flex items-center gap-2 text-sm text-[var(--web-brown-dark)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: user.preferences.fastingAware, onChange: (e) => updatePreferences({
          fastingAware: e.target.checked
        }) }),
        "Fasting-aware suggestions"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "mt-2 flex items-center gap-2 text-sm text-[var(--web-brown-dark)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: user.preferences.notifications, onChange: (e) => updatePreferences({
          notifications: e.target.checked
        }) }),
        "Push notifications (demo)"
      ] })
    ] })
  ] });
  const web = /* @__PURE__ */ jsxRuntimeExports.jsx(WebPageShell, { title: t("settings"), children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mx-auto max-w-xl space-y-4", children: sections }) });
  const mobile = /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "px-5 pt-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold", children: t("settings") }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-4 px-4 py-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-2xl bg-card p-4 ring-1 ring-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase text-muted-foreground", children: t("accentColor") }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 flex flex-wrap gap-2", children: ACCENT_PALETTES.map((a) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setAccentPalette(a), className: `rounded-full px-3 py-2 text-xs font-semibold ${accentPalette === a ? "bg-primary text-primary-foreground" : "bg-secondary"}`, children: t(`accents.${a}`) }, a)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-2xl bg-card p-4 ring-1 ring-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase text-muted-foreground", children: t("theme") }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ThemeToggle, { className: "h-11 w-11" }),
          ["light", "dark", "system"].map((th) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setTheme(th), className: `rounded-full px-4 py-2 text-sm font-semibold capitalize ${theme === th ? "bg-primary text-primary-foreground" : "bg-secondary"}`, children: th }, th))
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-2xl bg-card p-4 ring-1 ring-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase text-muted-foreground", children: "Demo role" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-2 flex flex-wrap gap-2", children: roles.map((r) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setRole(r), className: `rounded-full px-3 py-1.5 text-xs font-semibold ${user?.role === r ? "bg-primary text-primary-foreground" : "bg-secondary"}`, children: t(`roles.${r}`) }, r)) })
      ] }),
      user && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "rounded-2xl bg-card p-4 ring-1 ring-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs font-semibold uppercase text-muted-foreground", children: "Preferences" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "mt-3 flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: user.preferences.fastingAware, onChange: (e) => updatePreferences({
            fastingAware: e.target.checked
          }) }),
          "Fasting-aware suggestions"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "mt-2 flex items-center gap-2 text-sm", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: user.preferences.notifications, onChange: (e) => updatePreferences({
            notifications: e.target.checked
          }) }),
          "Push notifications (demo)"
        ] })
      ] })
    ] })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web, mobile });
}
export {
  SettingsPage as component
};
