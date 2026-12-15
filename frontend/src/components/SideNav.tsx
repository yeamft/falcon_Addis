import { Link, useLocation } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Calendar, Compass, Shield, Sparkles, Store } from "lucide-react";
import { tabs } from "./BottomNav";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import { useAppStore } from "@/hooks/use-app-store";
import type { TranslationKey } from "@/i18n/en";

const extraLinks = [
  { to: "/events", labelKey: "events", icon: Calendar },
  { to: "/scout", labelKey: "scout", icon: Sparkles },
] as const;

function NavItem({
  to,
  label,
  icon: Icon,
  active,
}: {
  to: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-primary/12 text-primary"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground",
      )}
    >
      <Icon className="h-[1.125rem] w-[1.125rem]" />
      {label}
    </Link>
  );
}

export function SideNav() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const { user } = useAppStore();

  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  const roleLinks: { to: string; labelKey: TranslationKey; icon: LucideIcon }[] = [];
  if (user?.role === "business") roleLinks.push({ to: "/business", labelKey: "business", icon: Store });
  if (user?.role === "admin") roleLinks.push({ to: "/admin", labelKey: "admin", icon: Shield });

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border px-4 py-6 lg:flex">
      <Link to="/" className="flex items-center gap-2.5 px-2">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Compass className="h-5 w-5" />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-base font-bold leading-none">{t("appName")}</span>
          <span className="mt-1 block text-[11px] text-muted-foreground">{t("tagline")}</span>
        </span>
      </Link>

      <nav aria-label="Main" className="mt-8 space-y-0.5">
        {tabs.map(({ to, labelKey, icon }) => (
          <NavItem key={to} to={to} label={t(labelKey)} icon={icon} active={isActive(to)} />
        ))}
      </nav>

      <div className="mt-6 border-t pt-6">
        <nav aria-label="More" className="space-y-0.5">
          {[...extraLinks, ...roleLinks].map(({ to, labelKey, icon }) => (
            <NavItem key={to} to={to} label={t(labelKey)} icon={icon} active={isActive(to)} />
          ))}
        </nav>
      </div>

      <div className="mt-auto space-y-4">
        <Link
          to="/scout"
          className="block rounded-2xl border bg-secondary/50 p-4 transition-colors hover:bg-secondary"
        >
          <p className="font-display text-sm font-bold">Become a Scout</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Earn TeleBirr rewards verifying places.
          </p>
        </Link>
        <div className="flex items-center justify-end px-1">
          <ThemeToggle className="h-9 w-9 border-0 bg-secondary shadow-none" />
        </div>
      </div>
    </aside>
  );
}
