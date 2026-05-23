import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Card, CardContent } from "@/components/ui/card";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useDesktopWeb } from "@/hooks/use-desktop-web";
import { WebFooter } from "./WebFooter";
import { WebHeader } from "./WebHeader";

/** Desktop shell: sticky header, growing main, footer */
export function WebAppLayout({
  children,
  searchQuery,
  onSearchChange,
}: {
  children: ReactNode;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-dvh flex-col bg-background">
        <WebHeader searchQuery={searchQuery} onSearchChange={onSearchChange} />
        <main className="flex-1">{children}</main>
        <WebFooter />
      </div>
    </TooltipProvider>
  );
}

export const webCard = "web-card";

export function webPillClass(active: boolean) {
  return `web-pill ${active ? "web-pill-active" : ""}`;
}

export function ResponsiveLayout({
  web,
  mobile,
}: {
  web: ReactNode;
  mobile: ReactNode;
}) {
  const isDesktop = useDesktopWeb();

  if (isDesktop) {
    return <div className="min-h-dvh w-full bg-[var(--web-bg)]">{web}</div>;
  }

  return <div className="min-h-dvh w-full">{mobile}</div>;
}

export function WebSectionHeader({
  title,
  action,
  className = "",
}: {
  title: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mb-5 flex items-center justify-between gap-4 ${className}`}>
      <h2 className="web-section-title">{title}</h2>
      {action}
    </div>
  );
}

export function WebPageShell({
  children,
  title,
  subtitle,
  headerExtra,
  searchQuery,
  onSearchChange,
  breadcrumb,
  sidebar,
  fullWidth,
}: {
  children: ReactNode;
  title: string;
  subtitle?: string;
  headerExtra?: ReactNode;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  breadcrumb?: { label: string; to?: string }[];
  /** Sticky filter column (lg+) */
  sidebar?: ReactNode;
  /** Skip inner max-width constraint on main (e.g. full-bleed map) */
  fullWidth?: boolean;
}) {
  return (
    <WebAppLayout searchQuery={searchQuery} onSearchChange={onSearchChange}>
      <div className={`web-container py-8 lg:py-10 ${fullWidth ? "" : ""}`}>
        {breadcrumb && breadcrumb.length > 0 && (
          <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-sm" aria-label="Breadcrumb">
            {breadcrumb.map((item, i) => (
              <span key={item.label} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-[var(--web-border)]">/</span>}
                {item.to ? (
                  <Link
                    to={item.to}
                    className="font-medium text-[var(--web-muted)] transition hover:text-[var(--web-brown-dark)]"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="font-medium text-[var(--web-brown-dark)]">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--web-border)] pb-8">
          <div>
            <p className="web-eyebrow">Addis Ababa</p>
            <h1 className="web-page-title mt-1">{title}</h1>
            {subtitle && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--web-muted)]">{subtitle}</p>
            )}
          </div>
          {headerExtra}
        </div>

        <div className={`mt-8 ${sidebar ? "grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]" : ""}`}>
          {sidebar && <aside className="hidden md:block">{sidebar}</aside>}
          <div className={fullWidth ? "min-w-0" : "min-w-0"}>{children}</div>
        </div>
      </div>
    </WebAppLayout>
  );
}

export function WebStatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="font-display text-2xl font-bold tracking-tight">{value}</p>
        <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
      </CardContent>
    </Card>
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
      <div className="web-card mx-auto max-w-md p-10 text-center">
        <button type="button" onClick={onAction} className="web-btn-primary w-full">
          {actionLabel}
        </button>
        <Link
          to={backTo}
          className="mt-5 inline-block text-sm font-semibold text-[var(--web-brown)] hover:text-[var(--web-brown-dark)]"
        >
          {backLabel}
        </Link>
      </div>
    </WebPageShell>
  );
}
