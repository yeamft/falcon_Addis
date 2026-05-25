import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

export type PortalNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

export function PortalDashboardShell({
  brand,
  title,
  subtitle,
  userName,
  userEmail,
  icon: Icon,
  navItems,
  activeHref,
  onNavigate,
  actions,
  onSignOut,
  children,
}: {
  brand: string;
  title: string;
  subtitle: string;
  userName: string;
  userEmail: string;
  icon: LucideIcon;
  navItems: PortalNavItem[];
  activeHref?: string;
  onNavigate?: (item: PortalNavItem) => void;
  actions?: ReactNode;
  onSignOut: () => void;
  children: ReactNode;
}) {
  const renderNavItem = (item: PortalNavItem, index: number, mobile = false) => {
    const ItemIcon = item.icon;
    const active = activeHref ? item.href === activeHref : index === 0;
    const className = mobile
      ? cn(
          "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold",
          active
            ? "border-slate-950 bg-slate-950 text-white"
            : "border-slate-200 bg-white text-slate-700",
        )
      : cn(
          "flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition hover:bg-white/10 hover:text-white",
          active ? "bg-white/10 text-white" : "text-white/70",
        );

    const content = (
      <>
        <ItemIcon className={mobile ? "h-3.5 w-3.5" : "h-4 w-4"} />
        {item.label}
      </>
    );

    if (onNavigate) {
      return (
        <button
          key={item.href}
          type="button"
          onClick={() => onNavigate(item)}
          className={className}
        >
          {content}
        </button>
      );
    }

    return (
      <a key={item.href} href={item.href} className={className}>
        {content}
      </a>
    );
  };

  return (
    <div className="min-h-dvh bg-slate-100 text-slate-950">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-slate-800 bg-slate-950 text-white lg:flex">
        <div className="border-b border-white/10 p-6">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
              <Icon className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-xs font-semibold uppercase tracking-[0.25em] text-white/50">
                TRIP
              </span>
              <span className="font-display text-lg font-bold">{brand}</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label={`${brand} navigation`}>
          {navItems.map((item, index) => renderNavItem(item, index))}
        </nav>

        <div className="space-y-3 border-t border-white/10 p-4">
          <div className="rounded-2xl bg-white/10 p-4">
            <p className="text-sm font-semibold">{userName}</p>
            <p className="mt-1 truncate text-xs text-white/55">{userEmail}</p>
          </div>
          <Link
            to="/"
            className="flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Public site
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      <main className="lg:pl-72">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur md:px-8">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white lg:hidden">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                  {brand}
                </p>
                <h1 className="font-display text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
                <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
              </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>

          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden" aria-label={`${brand} mobile navigation`}>
            {navItems.map((item, index) => renderNavItem(item, index, true))}
          </nav>
        </header>

        <div className="p-4 md:p-8">{children}</div>
      </main>
    </div>
  );
}

export function PortalAccessGate({
  brand,
  title,
  description,
  loginTo,
  loginLabel,
  icon: Icon,
}: {
  brand: string;
  title: string;
  description: string;
  loginTo: "/admin-login" | "/business-login";
  loginLabel: string;
  icon: LucideIcon;
}) {
  return (
    <div className="grid min-h-dvh bg-slate-100 text-slate-950 lg:grid-cols-[minmax(0,1fr)_minmax(28rem,34rem)]">
      <section className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="inline-flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
            <Icon className="h-6 w-6" />
          </span>
          <span className="font-display text-xl font-bold">TRIP {brand}</span>
        </Link>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/50">
            Separate Portal
          </p>
          <h1 className="mt-4 max-w-xl font-display text-5xl font-bold tracking-tight">{title}</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/65">{description}</p>
        </div>
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/70">
          <ArrowLeft className="h-4 w-4" />
          Return to public site
        </Link>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl ring-1 ring-slate-200">
          <Icon className="h-10 w-10 text-slate-950" />
          <h2 className="mt-5 font-display text-2xl font-bold">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
          <Link
            to={loginTo}
            className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {loginLabel}
          </Link>
          <Link
            to="/"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Public site
          </Link>
        </div>
      </section>
    </div>
  );
}

export function PortalLoginShell({
  brand,
  title,
  description,
  icon: Icon,
  children,
}: {
  brand: string;
  title: string;
  description: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh bg-slate-100 text-slate-950 lg:grid-cols-[minmax(0,1fr)_minmax(28rem,34rem)]">
      <section className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="inline-flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10">
            <Icon className="h-6 w-6" />
          </span>
          <span className="font-display text-xl font-bold">TRIP {brand}</span>
        </Link>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/50">
            Secure Portal Login
          </p>
          <h1 className="mt-4 max-w-xl font-display text-5xl font-bold tracking-tight">{title}</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-white/65">{description}</p>
        </div>
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-white/70">
          <ArrowLeft className="h-4 w-4" />
          Return to public site
        </Link>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 lg:hidden">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white">
                <Icon className="h-6 w-6" />
              </span>
              <span className="font-display text-xl font-bold">TRIP {brand}</span>
            </Link>
            <h1 className="mt-8 font-display text-3xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
