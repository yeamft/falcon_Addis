import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { d as useNavigate, L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { R as ResponsiveLayout, d as WebPageShell } from "./layout-CWyEVFAI.mjs";
import { useAppStore } from "./router-WmYntewz.mjs";
import { T as TYPE_LABEL, f as formatEtb, h as formatRange } from "./pricing-aQ8NG905.mjs";
import { u as usePlacesCatalog } from "./places-catalog-_5vlTjb0.mjs";
import { w as withCostDefaults, a as estimateTrip, e as estimateStop } from "./trip-cost-vuQz_wOO.mjs";
import { i as cn } from "./dropdown-menu-YJIo7UPg.mjs";
import { ay as Sparkles, F as Coffee, aP as UtensilsCrossed, Z as Landmark, aF as Trees, ae as Moon, ad as Minus, an as Plus, a9 as MapPin, aU as X, s as Check } from "../_libs/lucide-react.mjs";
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
import "../_libs/radix-ui__react-avatar.mjs";
import "../_libs/radix-ui__react-context.mjs";
import "../_libs/@radix-ui/react-use-callback-ref+[...].mjs";
import "../_libs/@radix-ui/react-use-layout-effect+[...].mjs";
import "../_libs/radix-ui__react-primitive.mjs";
import "../_libs/radix-ui__react-slot.mjs";
import "../_libs/radix-ui__react-compose-refs.mjs";
import "../_libs/@radix-ui/react-use-is-hydrated+[...].mjs";
import "../_libs/use-sync-external-store.mjs";
import "./dashboard-routes-CUIWJPi0.mjs";
import "../_libs/tanstack__query-core.mjs";
import "../_libs/tanstack__react-query.mjs";
import "../_libs/radix-ui__react-tooltip.mjs";
import "../_libs/radix-ui__primitive.mjs";
import "../_libs/@radix-ui/react-dismissable-layer+[...].mjs";
import "../_libs/@radix-ui/react-use-escape-keydown+[...].mjs";
import "../_libs/radix-ui__react-id.mjs";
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
const DAY_TYPES = [{
  id: "any",
  label: "A bit of everything",
  icon: Sparkles
}, {
  id: "coffee",
  label: "Coffee",
  icon: Coffee,
  types: ["cafe"]
}, {
  id: "food",
  label: "Food",
  icon: UtensilsCrossed,
  types: ["restaurant", "cafe"]
}, {
  id: "culture",
  label: "Culture",
  icon: Landmark,
  types: ["museum", "attraction", "market"]
}, {
  id: "outdoors",
  label: "Outdoors",
  icon: Trees,
  types: ["park", "pool", "resort"]
}, {
  id: "night",
  label: "Night out",
  icon: Moon,
  types: ["entertainment", "restaurant"]
}];
const BUDGET_PRESETS = [500, 1e3, 2e3, 5e3];
function BuildTripPage() {
  const {
    createTrip,
    user
  } = useAppStore();
  const {
    allItems
  } = usePlacesCatalog();
  const navigate = useNavigate();
  const [dayType, setDayType] = reactExports.useState("any");
  const [people, setPeople] = reactExports.useState(2);
  const [budget, setBudget] = reactExports.useState(1500);
  const [fastingOnly, setFastingOnly] = reactExports.useState(false);
  const [selected, setSelected] = reactExports.useState([]);
  const [saving, setSaving] = reactExports.useState(false);
  const settings = withCostDefaults({
    adults: people,
    children: 0
  });
  const day = DAY_TYPES.find((d) => d.id === dayType) ?? DAY_TYPES[0];
  const places = allItems.filter((d) => d.type !== "event");
  const byId = new Map(places.map((d) => [d.id, d]));
  const choices = places.filter((d) => !day.types || day.types.includes(d.type)).filter((d) => !fastingOnly || d.type !== "restaurant" || d.tags.includes("fasting-friendly")).sort((a, b) => b.reviewCount - a.reviewCount);
  const chosen = selected.map((id) => byId.get(id)).filter((d) => Boolean(d));
  const cost = chosen.length ? estimateTrip(chosen, settings) : null;
  const overBy = cost ? Math.round(cost.total.max - budget) : 0;
  const toggle = (id) => setSelected((s) => s.includes(id) ? s.filter((x) => x !== id) : [...s, id]);
  const save = async () => {
    if (chosen.length === 0) {
      toast.error("Add at least one place to your day");
      return;
    }
    setSaving(true);
    try {
      const id = await createTrip({
        title: dayType === "any" ? "My day out" : `${day.label} day`,
        stops: chosen.map((d, order) => ({
          placeId: d.id,
          order
        })),
        budget,
        costSettings: {
          adults: people,
          children: 0
        }
      });
      toast.success("Trip saved");
      void navigate({
        to: "/trips/$id",
        params: {
          id
        }
      });
    } finally {
      setSaving(false);
    }
  };
  const stepDayType = /* @__PURE__ */ jsxRuntimeExports.jsxs(Step, { n: 1, title: "What kind of day?", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex flex-wrap gap-2", children: DAY_TYPES.map((d) => {
      const on = d.id === dayType;
      return /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", "aria-pressed": on, onClick: () => setDayType(d.id), className: cn("inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors", on ? "border-primary bg-primary text-primary-foreground" : "border-[var(--web-border)] bg-card hover:border-primary/50"), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(d.icon, { className: "h-4 w-4" }),
        d.label
      ] }, d.id);
    }) }),
    (dayType === "any" || dayType === "food" || dayType === "night") && /* @__PURE__ */ jsxRuntimeExports.jsxs("label", { className: "mt-3 inline-flex items-center gap-2 text-sm text-[var(--web-muted)]", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("input", { type: "checkbox", checked: fastingOnly, onChange: (e) => setFastingOnly(e.target.checked), className: "h-4 w-4 accent-[var(--primary)]" }),
      "Only restaurants with fasting food (ጾም)"
    ] })
  ] });
  const stepGroup = /* @__PURE__ */ jsxRuntimeExports.jsx(Step, { n: 2, title: "Who's going, and what's the budget?", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start sm:gap-10", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mb-2 text-sm text-[var(--web-muted)]", children: "People" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inline-flex items-center rounded-full border border-[var(--web-border)] bg-card", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", "aria-label": "Fewer people", disabled: people <= 1, onClick: () => setPeople((p) => p - 1), className: "grid h-10 w-10 place-items-center rounded-full hover:bg-secondary disabled:opacity-40", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Minus, { className: "h-4 w-4" }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "w-10 text-center font-semibold tabular-nums", "aria-live": "polite", children: people }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", "aria-label": "More people", disabled: people >= 12, onClick: () => setPeople((p) => p + 1), className: "grid h-10 w-10 place-items-center rounded-full hover:bg-secondary disabled:opacity-40", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }) })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("label", { htmlFor: "budget", className: "mb-2 block text-sm text-[var(--web-muted)]", children: "Total budget for the group" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { id: "budget", type: "number", inputMode: "numeric", min: 0, step: 100, value: budget, onChange: (e) => setBudget(Math.max(0, Number(e.target.value) || 0)), className: "h-10 w-32 rounded-full border border-[var(--web-border)] bg-card pr-12 pl-4 text-sm font-semibold tabular-nums outline-none focus:ring-2 focus:ring-primary/40" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-xs text-[var(--web-muted)]", children: "ETB" })
        ] }),
        BUDGET_PRESETS.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => setBudget(b), className: cn("h-10 rounded-full border px-3.5 text-sm tabular-nums transition-colors", budget === b ? "border-primary text-primary" : "border-[var(--web-border)] bg-card hover:border-primary/50"), children: b.toLocaleString("en-US") }, b))
      ] })
    ] })
  ] }) });
  const stepPlaces = /* @__PURE__ */ jsxRuntimeExports.jsx(Step, { n: 3, title: "Pick your stops", hint: `${choices.length} places · tap to add`, children: choices.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "rounded-xl border border-dashed border-[var(--web-border)] p-6 text-center text-sm text-[var(--web-muted)]", children: "No places match. Try another kind of day." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "grid gap-3 sm:grid-cols-2", children: choices.map((d) => {
    const index = selected.indexOf(d.id);
    const on = index !== -1;
    const stopCost = estimateStop(d, settings);
    const tooExpensive = !on && stopCost.min > budget;
    return /* @__PURE__ */ jsxRuntimeExports.jsx("li", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", "aria-pressed": on, onClick: () => toggle(d.id), className: cn("flex w-full items-center gap-3 rounded-2xl border bg-card p-2.5 text-left transition-colors", on ? "border-primary ring-1 ring-primary" : "border-[var(--web-border)] hover:border-primary/50"), children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: d.image, alt: "", loading: "lazy", className: "h-16 w-16 shrink-0 rounded-xl object-cover" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block truncate font-semibold", children: d.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "block truncate text-xs text-[var(--web-muted)]", children: [
          TYPE_LABEL[d.type],
          " · ",
          d.neighborhood
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: cn("mt-1 block text-xs font-medium", tooExpensive ? "text-red-700" : "text-[var(--web-brown-dark)]"), children: [
          stopCost.max === 0 ? "Free" : `${(d.prices?.length ?? 0) === 0 ? "About " : "From "}${formatEtb(stopCost.min)} for ${people}`,
          tooExpensive && " · over budget"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold", on ? "bg-primary text-primary-foreground" : "bg-secondary"), "aria-hidden": true, children: on ? index + 1 : /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-4 w-4" }) })
    ] }) }, d.id);
  }) }) });
  const summary = /* @__PURE__ */ jsxRuntimeExports.jsxs("aside", { className: "rounded-2xl border border-[var(--web-border)] bg-card p-5 shadow-sm", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-lg font-bold", children: "Your day" }),
    chosen.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm text-[var(--web-muted)]", children: "No stops yet." }) : /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "mt-3 space-y-2", children: chosen.map((d, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex items-center gap-2 text-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground", children: i + 1 }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "min-w-0 flex-1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "block truncate font-medium", children: d.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "flex items-center gap-1 text-xs text-[var(--web-muted)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-3 w-3" }),
          " ",
          d.neighborhood
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", "aria-label": `Remove ${d.name}`, onClick: () => toggle(d.id), className: "grid h-7 w-7 place-items-center rounded-full text-[var(--web-muted)] hover:bg-secondary", children: /* @__PURE__ */ jsxRuntimeExports.jsx(X, { className: "h-4 w-4" }) })
    ] }, d.id)) }),
    cost && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-5 border-t border-[var(--web-border)] pt-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-baseline justify-between gap-3", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm text-[var(--web-muted)]", children: [
          "Estimated cost for ",
          people,
          " ",
          people === 1 ? "person" : "people"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-right font-display text-lg font-bold tabular-nums", children: formatRange(cost.total) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-3 h-2 overflow-hidden rounded-full bg-secondary", role: "meter", "aria-label": "Share of budget used", "aria-valuemin": 0, "aria-valuemax": budget, "aria-valuenow": Math.round(cost.total.max), children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: cn("h-full rounded-full", overBy > 0 ? "bg-red-600" : "bg-emerald-600"), style: {
        width: `${Math.min(100, budget ? cost.total.max / budget * 100 : 100)}%`
      } }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: cn("mt-2 flex items-center gap-1.5 text-sm font-medium", overBy > 0 ? "text-red-700" : "text-emerald-700"), children: overBy > 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        "Over your ",
        formatEtb(budget),
        " budget by up to ",
        formatEtb(overBy)
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Check, { className: "h-4 w-4" }),
        " Fits your ",
        formatEtb(budget),
        " budget"
      ] }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-2 text-xs text-[var(--web-muted)]", children: [
        "Includes rides between stops.",
        cost.hasUncertainPrices && " Some prices are estimates."
      ] })
    ] }),
    user ? /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => void save(), disabled: saving || chosen.length === 0, className: "mt-5 w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:brightness-110 disabled:opacity-50", children: chosen.length === 0 ? "Add a place to continue" : saving ? "Saving…" : "Save this trip" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/login", className: "mt-5 block w-full rounded-full bg-primary py-3 text-center text-sm font-semibold text-primary-foreground", children: "Sign in to save this trip" })
  ] });
  const web = /* @__PURE__ */ jsxRuntimeExports.jsx(WebPageShell, { title: "Plan a day", breadcrumb: [{
    label: "Trips",
    to: "/trips"
  }, {
    label: "Plan a day"
  }], children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-8", children: [
      stepDayType,
      stepGroup,
      stepPlaces
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lg:sticky lg:top-24 lg:self-start", children: summary })
  ] }) });
  const mobile = /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("header", { className: "px-5 pt-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold", children: "Plan a day" }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-7 px-4 pt-5 pb-6", children: [
      stepDayType,
      stepGroup,
      stepPlaces,
      summary
    ] })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web, mobile });
}
function Step({
  n,
  title,
  hint,
  children
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex items-baseline gap-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "grid h-7 w-7 shrink-0 place-items-center self-center rounded-full bg-[var(--web-brown-dark)] text-xs font-bold text-[var(--web-bg)]", children: n }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-lg font-bold", children: title }),
      hint && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "ml-auto text-xs text-[var(--web-muted)]", children: hint })
    ] }),
    children
  ] });
}
export {
  BuildTripPage as component
};
