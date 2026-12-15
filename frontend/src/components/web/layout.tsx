import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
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
  overlayHeader = false,
}: {
  children: ReactNode;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  /** The page starts with a full-bleed photo: the header floats over it until scrolled. */
  overlayHeader?: boolean;
}) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-dvh flex-col bg-background">
        <WebHeader
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          overlay={overlayHeader}
        />
        <main className={overlayHeader ? "-mt-[65px] flex-1" : "flex-1"}>{children}</main>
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
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // The server can't know the viewport, so on SSR + first client render we emit
  // both layouts and let CSS (md breakpoint = 768px, same as useDesktopWeb) show
  // the right one. After mount, the hidden layout is dropped. Wrappers stay in
  // place so the visible tree is never remounted — no flash of the wrong nav.
  const showWeb = !mounted || isDesktop;
  const showMobile = !mounted || !isDesktop;

  return (
    <>
      <div className="hidden min-h-dvh w-full bg-[var(--web-bg)] md:block">
        {showWeb ? web : null}
      </div>
      <div className="min-h-dvh w-full md:hidden">{showMobile ? mobile : null}</div>
    </>
  );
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

export type Crumb = { label: string; to?: string };

/** "Home / Section / Page": the last step is the current page. */
export function WebBreadcrumb({ items, className = "" }: { items: Crumb[]; className?: string }) {
  const steps: Crumb[] = [{ label: "Home", to: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb" className={`min-w-0 text-sm ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {steps.map((item, i) => {
          const last = i === steps.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--web-muted)]" aria-hidden />
              )}
              {item.to && !last ? (
                <Link
                  to={item.to}
                  className="text-[var(--web-muted)] transition hover:text-[var(--web-brown-dark)]"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className="truncate font-semibold text-[var(--web-brown-dark)]"
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function WebPageShell({
  children,
  title,
  headerExtra,
  searchQuery,
  onSearchChange,
  breadcrumb,
  sidebar,
  hideHeader = false,
}: {
  children: ReactNode;
  /** Page name: the last breadcrumb step and the (screen-reader) h1. */
  title: string;
  headerExtra?: ReactNode;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  /** Steps after "Home"; defaults to just the title. */
  breadcrumb?: Crumb[];
  /** Sticky filter column (lg+) */
  sidebar?: ReactNode;
  /** Skip inner max-width constraint on main (e.g. full-bleed map) */
  fullWidth?: boolean;
  /** Skip the breadcrumb row (the title stays for screen readers). */
  hideHeader?: boolean;
}) {
  return (
    <WebAppLayout searchQuery={searchQuery} onSearchChange={onSearchChange}>
      <div className="web-container py-6 lg:py-8">
        <h1 className="sr-only">{title}</h1>
        {!hideHeader && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <WebBreadcrumb items={breadcrumb ?? [{ label: title }]} />
            {headerExtra}
          </div>
        )}

        <div className={`${sidebar ? "grid gap-8 md:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)]" : ""}`}>
          {sidebar && <aside className="hidden md:block">{sidebar}</aside>}
          <div className="min-w-0">{children}</div>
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
    <WebPageShell title={title}>
      <div className="web-card mx-auto max-w-md p-10 text-center">
        <p className="mb-6 text-sm text-[var(--web-muted)]">{description}</p>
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
