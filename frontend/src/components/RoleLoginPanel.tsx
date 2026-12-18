import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Calendar, Lock, Shield, Store } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/hooks/use-app-store";
import { DEMO_ADMIN, DEMO_BUSINESS, DEMO_ORGANIZER } from "@/lib/api-client";
import type { UserRole } from "@/types/app";
import { BRAND } from "@/lib/brand";

const portalMeta = {
  admin: {
    icon: Shield,
    title: "Admin sign in",
    description: "Sign in with your admin credentials to access moderation and scout payouts.",
    demo: DEMO_ADMIN,
    role: "admin" as const,
    welcome: "Admin",
    dashboardTo: "/admin" as const,
  },
  business: {
    icon: Store,
    title: "Business sign in",
    description: "Sign in with your business account to manage venues and live status.",
    demo: DEMO_BUSINESS,
    role: "business" as const,
    welcome: "Business owner",
    dashboardTo: "/business" as const,
    registerTo: "/business-register" as const,
  },
  organizer: {
    icon: Calendar,
    title: "Organizer sign in",
    description: `Sign in to create and manage public events on ${BRAND}.`,
    demo: DEMO_ORGANIZER,
    role: "organizer" as const,
    welcome: "Organizer",
    dashboardTo: "/organizer" as const,
    registerTo: "/organizer-register" as const,
  },
};

type DashboardRoute = (typeof portalMeta)[keyof typeof portalMeta]["dashboardTo"];

export function RoleLoginPanel({
  portal,
  variant = "card",
  redirectTo,
  showHeader = true,
}: {
  portal: keyof typeof portalMeta;
  variant?: "card" | "web";
  redirectTo?: DashboardRoute;
  /** Hide the icon and title when the page around the panel already shows them. */
  showHeader?: boolean;
}) {
  const { user, signInWithRole, signOut } = useAppStore();
  const navigate = useNavigate();
  const meta = portalMeta[portal];
  const Icon = meta.icon;
  const dashboardTo = redirectTo ?? meta.dashboardTo;
  const [email, setEmail] = useState(meta.demo.email);
  const [password, setPassword] = useState(meta.demo.password);
  const [loading, setLoading] = useState(false);

  const wrongRole = user && user.role !== meta.role;
  const signedInForPortal = user?.role === meta.role;

  const submit = async (e: React.FormEvent) => {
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

  const shellClass =
    variant === "web"
      ? "mx-auto max-w-md rounded-2xl bg-card p-8 text-card-foreground shadow-sm ring-1 ring-[var(--web-border)]"
      : "rounded-2xl bg-card p-6 ring-1 ring-border";

  return (
    <div className={shellClass}>
      <div className={showHeader ? "mb-6 flex flex-col items-center text-center" : "hidden"}>
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
            variant === "web"
              ? "bg-[var(--web-olive)]/15 text-[var(--web-olive)]"
              : "bg-primary/10 text-primary"
          }`}
        >
          <Icon className="h-7 w-7" />
        </div>
        <h2
          className={`mt-4 font-display text-xl font-bold ${
            variant === "web" ? "text-[var(--web-brown-dark)]" : ""
          }`}
        >
          {meta.title}
        </h2>
        <p
          className={`mt-2 text-sm ${variant === "web" ? "text-[var(--web-muted)]" : "text-muted-foreground"}`}
        >
          {meta.description}
        </p>
      </div>

      {signedInForPortal && (
        <div
          className={`mb-4 rounded-xl px-4 py-3 text-sm ${
            variant === "web"
              ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-100 dark:ring-emerald-800"
              : "bg-success/15 text-success-foreground"
          }`}
        >
          <p>
            You are signed in as <strong>{user.name}</strong>.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link
              to={dashboardTo}
              className={
                variant === "web"
                  ? "rounded-full bg-foreground px-4 py-2 text-xs font-semibold text-background"
                  : "rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
              }
            >
              Open dashboard
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className={
                variant === "web"
                  ? "rounded-full border border-[var(--web-border)] px-4 py-2 text-xs font-semibold text-[var(--web-brown-dark)]"
                  : "rounded-lg bg-secondary px-4 py-2 text-xs font-semibold"
              }
            >
              Sign in with another account
            </button>
          </div>
        </div>
      )}

      {wrongRole && (
        <div
          className={`mb-4 rounded-xl px-4 py-3 text-sm ${
            variant === "web"
              ? "bg-amber-50 text-amber-900 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-100 dark:ring-amber-800"
              : "bg-warning/15 text-warning-foreground"
          }`}
        >
          You are signed in as <strong>{user.role}</strong>. Sign in with a {portal} account below.
        </div>
      )}

      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
            className={
              variant === "web"
                ? "w-full rounded-xl border border-[var(--web-border)] bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-[var(--web-tan)]"
                : "w-full rounded-xl bg-secondary px-4 py-2.5 text-sm outline-none"
            }
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete="current-password"
            className={
              variant === "web"
                ? "w-full rounded-xl border border-[var(--web-border)] bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-[var(--web-tan)]"
                : "w-full rounded-xl bg-secondary px-4 py-2.5 text-sm outline-none"
            }
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className={
            variant === "web"
              ? "flex w-full items-center justify-center gap-2 rounded-full bg-foreground py-3 text-sm font-semibold text-background hover:bg-[var(--web-brown-dark)] dark:hover:bg-foreground dark:hover:brightness-110 disabled:opacity-60"
              : "flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
          }
        >
          <Lock className="h-4 w-4" />
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p
        className={`mt-4 text-center text-[11px] ${
          variant === "web" ? "text-[var(--web-muted)]" : "text-muted-foreground"
        }`}
      >
        Demo: {meta.demo.email} / {meta.demo.password}
      </p>

      {"registerTo" in meta && (
        <Link
          to={meta.registerTo}
          className={`mt-3 block text-center text-sm font-semibold ${
            variant === "web" ? "text-[var(--web-brown-dark)]" : "text-primary"
          }`}
        >
          Need access? Register for admin approval
        </Link>
      )}

      <div className="mt-6 border-t border-border pt-5 text-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to {BRAND}
        </Link>
      </div>
    </div>
  );
}
