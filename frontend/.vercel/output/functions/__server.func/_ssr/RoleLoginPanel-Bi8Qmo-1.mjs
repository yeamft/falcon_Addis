import { r as reactExports, j as jsxRuntimeExports } from "../_libs/react.mjs";
import { d as useNavigate, L as Link } from "../_libs/tanstack__react-router.mjs";
import { t as toast } from "../_libs/sonner.mjs";
import { useAppStore, DEMO_ORGANIZER, BRAND, DEMO_BUSINESS, DEMO_ADMIN } from "./router-WmYntewz.mjs";
import { C as Calendar, aA as Store, aw as Shield, a4 as Lock, d as ArrowLeft } from "../_libs/lucide-react.mjs";
const portalMeta = {
  admin: {
    icon: Shield,
    title: "Admin sign in",
    description: "Sign in with your admin credentials to access moderation and scout payouts.",
    demo: DEMO_ADMIN,
    role: "admin",
    welcome: "Admin",
    dashboardTo: "/admin"
  },
  business: {
    icon: Store,
    title: "Business sign in",
    description: "Sign in with your business account to manage venues and live status.",
    demo: DEMO_BUSINESS,
    role: "business",
    welcome: "Business owner",
    dashboardTo: "/business",
    registerTo: "/business-register"
  },
  organizer: {
    icon: Calendar,
    title: "Organizer sign in",
    description: `Sign in to create and manage public events on ${BRAND}.`,
    demo: DEMO_ORGANIZER,
    role: "organizer",
    welcome: "Organizer",
    dashboardTo: "/organizer",
    registerTo: "/organizer-register"
  }
};
function RoleLoginPanel({
  portal,
  variant = "card",
  redirectTo,
  showHeader = true
}) {
  const { user, signInWithRole, signOut } = useAppStore();
  const navigate = useNavigate();
  const meta = portalMeta[portal];
  const Icon = meta.icon;
  const dashboardTo = redirectTo ?? meta.dashboardTo;
  const [email, setEmail] = reactExports.useState(meta.demo.email);
  const [password, setPassword] = reactExports.useState(meta.demo.password);
  const [loading, setLoading] = reactExports.useState(false);
  const wrongRole = user && user.role !== meta.role;
  const signedInForPortal = user?.role === meta.role;
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (wrongRole) signOut();
      await signInWithRole(email, password, meta.role);
      toast.success(`Welcome, ${meta.welcome}`);
      await navigate({ to: dashboardTo });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  };
  const shellClass = variant === "web" ? "mx-auto max-w-md rounded-2xl bg-card p-8 text-card-foreground shadow-sm ring-1 ring-[var(--web-border)]" : "rounded-2xl bg-card p-6 ring-1 ring-border";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: shellClass, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: showHeader ? "mb-6 flex flex-col items-center text-center" : "hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: `flex h-14 w-14 items-center justify-center rounded-2xl ${variant === "web" ? "bg-[var(--web-olive)]/15 text-[var(--web-olive)]" : "bg-primary/10 text-primary"}`,
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: "h-7 w-7" })
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "h2",
        {
          className: `mt-4 font-display text-xl font-bold ${variant === "web" ? "text-[var(--web-brown-dark)]" : ""}`,
          children: meta.title
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "p",
        {
          className: `mt-2 text-sm ${variant === "web" ? "text-[var(--web-muted)]" : "text-muted-foreground"}`,
          children: meta.description
        }
      )
    ] }),
    signedInForPortal && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: `mb-4 rounded-xl px-4 py-3 text-sm ${variant === "web" ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-100 dark:ring-emerald-800" : "bg-success/15 text-success-foreground"}`,
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
            "You are signed in as ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: user.name }),
            "."
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Link,
              {
                to: dashboardTo,
                className: variant === "web" ? "rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background" : "rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground",
                children: "Open dashboard"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "button",
              {
                type: "button",
                onClick: () => signOut(),
                className: variant === "web" ? "rounded-full border border-[var(--web-border)] px-4 py-2 text-xs font-semibold text-[var(--web-brown-dark)]" : "rounded-lg bg-secondary px-4 py-2 text-xs font-semibold",
                children: "Sign in with another account"
              }
            )
          ] })
        ]
      }
    ),
    wrongRole && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: `mb-4 rounded-xl px-4 py-3 text-sm ${variant === "web" ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-100 dark:ring-amber-800" : "bg-warning/15 text-warning-foreground"}`,
        children: [
          "You are signed in as ",
          /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: user.role }),
          ". Sign in with a ",
          portal,
          " account below."
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: submit, className: "space-y-3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: "Email" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "email",
            value: email,
            onChange: (e) => setEmail(e.target.value),
            required: true,
            autoComplete: "username",
            className: variant === "web" ? "w-full rounded-xl border border-[var(--web-border)] bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-[var(--web-tan)]" : "w-full rounded-xl bg-secondary px-4 py-2.5 text-sm outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground", children: "Password" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            type: "password",
            value: password,
            onChange: (e) => setPassword(e.target.value),
            required: true,
            minLength: 6,
            autoComplete: "current-password",
            className: variant === "web" ? "w-full rounded-xl border border-[var(--web-border)] bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-[var(--web-tan)]" : "w-full rounded-xl bg-secondary px-4 py-2.5 text-sm outline-none"
          }
        )
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          type: "submit",
          disabled: loading,
          className: variant === "web" ? "flex w-full items-center justify-center gap-2 rounded-full bg-foreground py-3 text-sm font-semibold text-background hover:bg-[var(--web-brown-dark)] dark:hover:bg-foreground dark:hover:brightness-110 disabled:opacity-60" : "flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Lock, { className: "h-4 w-4" }),
            loading ? "Signing in…" : "Sign in"
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "p",
      {
        className: `mt-4 text-center text-[11px] ${variant === "web" ? "text-[var(--web-muted)]" : "text-muted-foreground"}`,
        children: [
          "Demo: ",
          meta.demo.email,
          " / ",
          meta.demo.password
        ]
      }
    ),
    "registerTo" in meta && /* @__PURE__ */ jsxRuntimeExports.jsx(
      Link,
      {
        to: meta.registerTo,
        className: `mt-3 block text-center text-sm font-semibold ${variant === "web" ? "text-[var(--web-brown-dark)]" : "text-primary"}`,
        children: "Need access? Register for admin approval"
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-6 border-t border-border pt-5 text-center", children: /* @__PURE__ */ jsxRuntimeExports.jsxs(
      Link,
      {
        to: "/",
        className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(ArrowLeft, { className: "h-4 w-4" }),
          " Back to ",
          BRAND
        ]
      }
    ) })
  ] });
}
export {
  RoleLoginPanel as R
};
