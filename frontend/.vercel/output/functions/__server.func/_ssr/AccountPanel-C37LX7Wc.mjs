import { j as jsxRuntimeExports } from "../_libs/react.mjs";
import { useAppStore } from "./router-WmYntewz.mjs";
import { u as useDashboardTheme } from "./use-hash-section-tsCbuFgO.mjs";
import { a9 as MapPin, a6 as LogOut } from "../_libs/lucide-react.mjs";
const ROLE_LABEL = {
  customer: "Traveler",
  scout: "Scout",
  business: "Business owner",
  organizer: "Event organizer",
  admin: "Admin"
};
const card = "rounded-2xl border border-[var(--pc-border)] bg-white p-5";
function AccountPanel({ onSignOut }) {
  const { user, updatePreferences } = useAppStore();
  const [theme, setTheme] = useDashboardTheme();
  if (!user) return null;
  const initial = (user.name[0] ?? "?").toUpperCase();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid max-w-3xl gap-4", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: `${card} flex flex-wrap items-center gap-4`, children: [
      user.avatar ? /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: user.avatar, alt: "", className: "h-16 w-16 rounded-full object-cover" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-16 w-16 shrink-0 place-items-center rounded-full bg-primary text-2xl font-semibold text-primary-foreground", children: initial }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-lg font-semibold", children: user.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "truncate text-[var(--pc-text-2)]", children: user.email }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[var(--pc-text-2)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-primary", children: ROLE_LABEL[user.role] }),
          user.neighborhood && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "inline-flex items-center gap-1", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-3.5 w-3.5" }),
            " ",
            user.neighborhood
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: card, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold", children: "Preferences" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-4 divide-y divide-[var(--pc-border-soft)]", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Row, { label: "Appearance", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "inline-flex rounded-lg bg-[var(--pc-hover)] p-1", children: ["light", "dark"].map((th) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "button",
          {
            type: "button",
            onClick: () => setTheme(th),
            "aria-pressed": theme === th,
            className: `rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition ${theme === th ? "bg-[var(--pc-surface)] shadow-sm" : "text-[var(--pc-text-2)] hover:text-[var(--pc-text)]"}`,
            children: th
          },
          th
        )) }) }),
        user.role === "customer" && /* @__PURE__ */ jsxRuntimeExports.jsx(Row, { label: "Suggest fasting food (ጾም)", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Switch,
          {
            label: "Suggest fasting food",
            checked: user.preferences.fastingAware,
            onChange: (v) => updatePreferences({ fastingAware: v })
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(Row, { label: "Notifications", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          Switch,
          {
            label: "Notifications",
            checked: user.preferences.notifications,
            onChange: (v) => updatePreferences({ notifications: v })
          }
        ) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "button",
      {
        type: "button",
        onClick: onSignOut,
        className: "inline-flex w-fit items-center gap-2 rounded-xl border border-[var(--pc-border)] bg-white px-4 py-2.5 font-semibold text-[#c63a28] transition hover:bg-[#c63a28]/10",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(LogOut, { className: "h-4 w-4" }),
          " Sign out"
        ]
      }
    )
  ] });
}
function Row({ label, children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-4 py-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: label }),
    children
  ] });
}
function Switch({
  label,
  checked,
  onChange
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": checked,
      "aria-label": label,
      onClick: () => onChange(!checked),
      className: `relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-primary" : "bg-[var(--pc-border-strong)]"}`,
      children: /* @__PURE__ */ jsxRuntimeExports.jsx(
        "span",
        {
          className: `absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-[#fff] shadow transition ${checked ? "translate-x-5" : ""}`
        }
      )
    }
  );
}
export {
  AccountPanel as A
};
