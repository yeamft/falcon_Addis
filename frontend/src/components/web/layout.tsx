import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { WebHeader } from "./WebHeader";

export const webCard =
  "rounded-2xl bg-white shadow-sm ring-1 ring-[var(--web-border)]";

export function webPillClass(active: boolean) {
  return `rounded-full px-4 py-1.5 text-sm font-medium transition ${
    active
      ? "bg-[var(--web-tan)] text-white"
      : "bg-white text-[var(--web-brown-dark)] ring-1 ring-[var(--web-border)] hover:ring-[var(--web-tan)]"
  }`;
}

export function ResponsiveLayout({
  web,
  mobile,
}: {
  web: ReactNode;
  mobile: ReactNode;
}) {
  return (
    <>
      <div className="hidden min-h-dvh bg-[var(--web-bg)] lg:block">{web}</div>
      <div className="lg:hidden">{mobile}</div>
    </>
  );
}

export function WebPageShell({
  children,
  title,
  subtitle,
  headerExtra,
  searchQuery,
  onSearchChange,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  headerExtra?: ReactNode;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}) {
  return (
    <div className="min-h-dvh bg-[var(--web-bg)]">
      <WebHeader searchQuery={searchQuery} onSearchChange={onSearchChange} />
      <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-[var(--web-muted)]">
              Addis Ababa
            </p>
            <h1 className="font-display text-3xl font-bold text-[var(--web-brown-dark)]">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-[var(--web-muted)]">{subtitle}</p>}
          </div>
          {headerExtra}
        </div>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

export function WebStatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={`${webCard} p-4 text-center`}>
      <p className="font-display text-2xl font-bold text-[var(--web-brown-dark)]">{value}</p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--web-muted)]">
        {label}
      </p>
    </div>
  );
}

export function WebGateCard({
  title,
  description,
  actionLabel,
  onAction,
  backTo,
  backLabel = "Back to profile",
}: {
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  backTo: "/profile";
  backLabel?: string;
}) {
  return (
    <WebPageShell title={title} subtitle={description}>
      <div className={`${webCard} mx-auto max-w-md p-8 text-center`}>
        <button
          type="button"
          onClick={onAction}
          className="w-full rounded-full bg-[var(--web-brown)] py-3 text-sm font-semibold text-white hover:bg-[var(--web-brown-dark)]"
        >
          {actionLabel}
        </button>
        <Link to={backTo} className="mt-4 inline-block text-sm font-semibold text-[var(--web-tan)]">
          {backLabel}
        </Link>
      </div>
    </WebPageShell>
  );
}
