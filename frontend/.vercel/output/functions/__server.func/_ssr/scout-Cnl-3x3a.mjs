import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { A as AppShell } from "./AppShell-D0X2hPyv.mjs";
import { d as WebPageShell, w as webCard, R as ResponsiveLayout } from "./layout-CWyEVFAI.mjs";
import { useAppStore, useI18n, DEMO_SCOUT, scoutLeaderboard } from "./router-WmYntewz.mjs";
import { M as ManageListingsPanel } from "./ManageListingsPanel-B6Nu-10B.mjs";
import { u as usePlacesCatalog } from "./places-catalog-_5vlTjb0.mjs";
import { ax as ShieldCheck, aG as TrendingUp, a9 as MapPin, aI as Trophy, ay as Sparkles } from "../_libs/lucide-react.mjs";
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
import "./ListingFormDialog-BSMUqhug.mjs";
import "./button-qvJpUJMM.mjs";
import "../_libs/class-variance-authority.mjs";
import "./dialog-B8x3ZpEH.mjs";
import "../_libs/radix-ui__react-dialog.mjs";
import "../_libs/radix-ui__react-switch.mjs";
import "../_libs/radix-ui__react-use-previous.mjs";
import "./pricing-aQ8NG905.mjs";
import "../_libs/radix-ui__react-label.mjs";
import "./visitor-info-Di2HtNxd.mjs";
function ScoutPlacesBrowse({ variant = "web" }) {
  const { destinations, events, isLoading } = usePlacesCatalog();
  const venues = destinations.filter((d) => d.type !== "event");
  const card = variant === "web" ? webCard : "rounded-2xl bg-card p-3 ring-1 ring-border";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-3", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-lg font-bold text-[var(--web-brown-dark)]", children: "Browse places & events" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--web-muted)]", children: "Reference listings when claiming bounties or submitting new venues." }),
    isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-[var(--web-muted)]", children: "Loading catalog…" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mb-2 text-xs font-semibold uppercase text-[var(--web-muted)]", children: [
          "Venues (",
          venues.length,
          ")"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "max-h-48 space-y-2 overflow-y-auto", children: venues.slice(0, 12).map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: `${card} flex items-center justify-between gap-2 p-3`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-sm font-medium", children: p.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Link,
            {
              to: "/places/$id",
              params: { id: p.id },
              className: "text-xs font-semibold text-[var(--web-tan)]",
              children: "Open"
            }
          )
        ] }, p.id)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mb-2 text-xs font-semibold uppercase text-[var(--web-muted)]", children: [
          "Events (",
          events.length,
          ")"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { className: "max-h-36 space-y-2 overflow-y-auto", children: events.map((e) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: `${card} flex items-center gap-2 p-3 text-sm`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-3 w-3 shrink-0 text-[var(--web-olive)]" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-medium", children: e.name }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-[var(--web-muted)]", children: e.neighborhood })
        ] }, e.id)) })
      ] })
    ] })
  ] });
}
function ScoutPage() {
  const {
    user,
    bounties,
    claimBounty,
    submitBounty,
    signIn
  } = useAppStore();
  const {
    t,
    lang
  } = useI18n();
  const [selectedId, setSelectedId] = reactExports.useState(bounties[0]?.id ?? "");
  const [note, setNote] = reactExports.useState("");
  const openBounties = bounties.filter((b) => b.status === "open" || b.status === "claimed");
  const selected = bounties.find((b) => b.id === selectedId);
  const points = user?.scoutPoints ?? 0;
  const stats = [`${points} pts`, user?.scoutAccuracy !== void 0 ? `${user.scoutAccuracy}% accuracy` : null].filter(Boolean).join(" · ");
  const payoutLine = user?.telebirrPhone ? `${t("telebirr")}: ${user.telebirrPhone}` : "No TeleBirr payout number on file yet.";
  const hero = /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-3xl bg-primary p-6 text-primary-foreground", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs uppercase opacity-80", children: "Scout level" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display text-3xl font-bold", children: user?.scoutLevel ?? "New scout" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm opacity-90", children: stats })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-12 w-12 opacity-90" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-xs opacity-90", children: payoutLine })
  ] });
  const web = /* @__PURE__ */ jsxRuntimeExports.jsxs(WebPageShell, { title: t("scout"), children: [
    !user && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => void signIn("scout"), className: "mb-4 text-sm font-semibold text-[var(--web-tan)]", children: [
      t("signIn"),
      " as Scout →"
    ] }),
    hero,
    user?.role === "scout" && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 space-y-8", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(ManageListingsPanel, { mode: "scout", role: "scout", variant: "web" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ScoutPlacesBrowse, { variant: "web" })
    ] }),
    !user && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-4 text-sm text-[var(--web-muted)]", children: [
      "Demo scout: ",
      DEMO_SCOUT.email,
      " / ",
      DEMO_SCOUT.password
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-8 grid gap-8 lg:grid-cols-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "mb-4 flex items-center gap-2 font-display text-xl font-bold text-[var(--web-brown-dark)]", children: [
          "Bounty marketplace ",
          /* @__PURE__ */ jsxRuntimeExports.jsx(TrendingUp, { className: "h-4 w-4 text-[var(--web-tan)]" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: openBounties.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${webCard} p-4`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-semibold text-[var(--web-brown-dark)]", children: lang === "am" ? b.titleAm : b.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 flex items-center gap-2 text-xs text-[var(--web-muted)]", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-3 w-3" }),
            " ",
            b.neighborhood,
            " · ",
            b.status
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex items-center gap-2", children: [
            b.status === "open" && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => {
              if (!user || user.role !== "scout") {
                toast.error("Sign in with a scout account to claim bounties");
                return;
              }
              claimBounty(b.id);
              setSelectedId(b.id);
              toast.success("Bounty claimed!");
            }, className: "rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground", children: t("claimBounty") }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full bg-[var(--web-tan)]/20 px-2 py-1 text-xs font-bold text-[var(--web-brown-dark)]", children: [
              "+",
              b.reward,
              " ETB"
            ] })
          ] })
        ] }, b.id)) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "mb-4 flex items-center gap-2 font-display text-xl font-bold text-[var(--web-brown-dark)]", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { className: "h-4 w-4" }),
          " ",
          t("leaderboard")
        ] }),
        scoutLeaderboard.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${webCard} mb-2 flex justify-between px-4 py-3`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-medium text-[var(--web-brown-dark)]", children: [
            i + 1,
            ". ",
            s.name
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-[var(--web-muted)]", children: [
            s.points,
            " pts · ",
            s.accuracy,
            "%"
          ] })
        ] }, s.name)),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "mb-3 mt-6 font-display text-lg font-bold text-[var(--web-brown-dark)]", children: t("submitBounty") }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `${webCard} space-y-3 p-4`, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("select", { value: selectedId, onChange: (e) => setSelectedId(e.target.value), className: "w-full rounded-lg border border-[var(--web-border)] px-2 py-2 text-sm", children: bounties.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: b.id, children: b.title }, b.id)) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("textarea", { value: note, onChange: (e) => setNote(e.target.value), placeholder: "Photo notes, route verification, menu updates…", className: "w-full rounded-lg border border-[var(--web-border)] px-3 py-2 text-sm" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => {
            if (!user || user.role !== "scout") {
              toast.error("Sign in with a scout account to submit");
              return;
            }
            if (!selected || !note.trim()) {
              toast.error("Add evidence notes");
              return;
            }
            submitBounty({
              bountyId: selected.id,
              missionTitle: selected.title,
              neighborhood: selected.neighborhood,
              note: note.trim(),
              reward: selected.reward
            });
            setNote("");
            toast.success("Submitted for review — TeleBirr on approval");
          }, className: "w-full rounded-full bg-foreground py-2 text-sm font-semibold text-background", children: "Submit for review" })
        ] }),
        user?.role === "admin" && /* @__PURE__ */ jsxRuntimeExports.jsx(Link, { to: "/admin", className: "mt-4 block text-center text-sm font-semibold text-[var(--web-tan)]", children: "Open admin moderation →" })
      ] })
    ] })
  ] });
  const mobile = /* @__PURE__ */ jsxRuntimeExports.jsxs(AppShell, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "px-5 pb-3 pt-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Sparkles, { className: "h-5 w-5 text-primary" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display text-2xl font-bold", children: t("scout") })
      ] }),
      !user && /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { type: "button", onClick: () => void signIn("scout"), className: "mt-2 text-sm font-semibold text-primary", children: [
        t("signIn"),
        " as Scout"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mx-4 mt-3 rounded-3xl bg-gradient-to-br from-primary to-primary/70 p-5 text-primary-foreground", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs uppercase opacity-80", children: "Scout level" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-display text-3xl font-bold", children: user?.scoutLevel ?? "New scout" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs opacity-80", children: stats })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(ShieldCheck, { className: "h-10 w-10" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-3 text-xs opacity-90", children: payoutLine })
    ] }),
    user?.role === "scout" && /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-6 px-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "mb-3 font-display text-lg font-bold", children: "Register place data" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(ManageListingsPanel, { mode: "scout", role: "scout", variant: "card" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-6 px-4", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-3 flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "font-display text-lg font-bold", children: "Bounty marketplace" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(TrendingUp, { className: "h-4 w-4 text-primary" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: openBounties.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "rounded-2xl bg-card p-4 ring-1 ring-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm font-semibold", children: lang === "am" ? b.titleAm : b.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "mt-1 flex items-center gap-2 text-[11px] text-muted-foreground", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(MapPin, { className: "h-3 w-3" }),
          " ",
          b.neighborhood,
          " · ",
          b.status
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex gap-2", children: [
          b.status === "open" && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => {
            if (!user || user.role !== "scout") {
              toast.error("Sign in with a scout account to claim bounties");
              return;
            }
            claimBounty(b.id);
            setSelectedId(b.id);
            toast.success("Bounty claimed!");
          }, className: "rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground", children: t("claimBounty") }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "rounded-full bg-success/15 px-2 py-1 text-xs font-bold text-success", children: [
            "+",
            b.reward,
            " ETB"
          ] })
        ] })
      ] }, b.id)) })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "mt-6 px-4 pb-6", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "mb-3 flex items-center gap-2 font-display text-lg font-bold", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx(Trophy, { className: "h-4 w-4" }),
        " ",
        t("leaderboard")
      ] }),
      scoutLeaderboard.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mb-2 flex justify-between rounded-xl bg-card px-4 py-3 ring-1 ring-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-medium", children: [
          i + 1,
          ". ",
          s.name
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
          s.points,
          " pts · ",
          s.accuracy,
          "%"
        ] })
      ] }, s.name)),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "mb-3 mt-6 font-display text-lg font-bold", children: t("submitBounty") }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-2 rounded-2xl bg-card p-4 ring-1 ring-border", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("select", { value: selectedId, onChange: (e) => setSelectedId(e.target.value), className: "w-full rounded-lg border border-border bg-background px-2 py-2 text-sm", children: bounties.map((b) => /* @__PURE__ */ jsxRuntimeExports.jsx("option", { value: b.id, children: b.title }, b.id)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("textarea", { value: note, onChange: (e) => setNote(e.target.value), placeholder: "Photo notes…", className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { type: "button", onClick: () => {
          if (!user || user.role !== "scout") {
            toast.error("Sign in with a scout account to submit");
            return;
          }
          if (!selected || !note.trim()) {
            toast.error("Add evidence notes");
            return;
          }
          submitBounty({
            bountyId: selected.id,
            missionTitle: selected.title,
            neighborhood: selected.neighborhood,
            note: note.trim(),
            reward: selected.reward
          });
          setNote("");
          toast.success("Submitted for review");
        }, className: "w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground", children: "Submit for review" })
      ] })
    ] })
  ] });
  return /* @__PURE__ */ jsxRuntimeExports.jsx(ResponsiveLayout, { web, mobile });
}
export {
  ScoutPage as component
};
