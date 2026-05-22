import { Link, useLocation } from "@tanstack/react-router";
import { Compass, Calendar, Sparkles, Map, Route, User, Shield, Store } from "lucide-react";
import { tabs } from "./BottomNav";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageToggle } from "./LanguageToggle";
import { useI18n } from "@/i18n/context";
import { useAppStore } from "@/hooks/use-app-store";

const extraLinks = [
  { to: "/events", labelKey: "events", icon: Calendar },
  { to: "/scout", labelKey: "scout", icon: Sparkles },
] as const;

export function SideNav() {
  const { pathname } = useLocation();
  const { t } = useI18n();
  const { user } = useAppStore();

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-card/50 px-5 py-6 lg:flex">
      <div className="flex items-start justify-between gap-2">
        <Link to="/" className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Compass className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-base font-bold leading-none">{t("appName")}</p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
              {t("tagline")}
            </p>
          </div>
        </Link>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <div className="flex items-center gap-1">
            <LanguageToggle className="border-0 bg-secondary/80 p-0.5" />
            <ThemeToggle className="h-9 w-9 border-0 bg-secondary/80" />
          </div>
        </div>
      </div>

      <nav className="mt-8 space-y-1">
        {tabs.map(({ to, labelKey, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t(labelKey)}
            </Link>
          );
        })}
        {extraLinks.map(({ to, labelKey, icon: Icon }) => {
          const active = pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t(labelKey)}
            </Link>
          );
        })}
        {user?.role === "business" && (
          <Link
            to="/business"
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
              pathname.startsWith("/business") ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
            }`}
          >
            <Store className="h-4 w-4" />
            {t("business")}
          </Link>
        )}
        {user?.role === "admin" && (
          <Link
            to="/admin"
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
              pathname.startsWith("/admin") ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
            }`}
          >
            <Shield className="h-4 w-4" />
            {t("admin")}
          </Link>
        )}
      </nav>

      <div className="mt-auto space-y-2">
        <Link
          to="/scout"
          className="block rounded-2xl bg-gradient-to-br from-primary/10 to-accent p-4"
        >
          <p className="font-display text-sm font-bold">Become a Scout</p>
          <p className="mt-1 text-xs text-muted-foreground">Earn TeleBirr rewards verifying places.</p>
        </Link>
        <Link to="/map" className="flex items-center gap-2 text-xs font-semibold text-primary">
          <Map className="h-3.5 w-3.5" />
          {t("mapExplorer")} →
        </Link>
      </div>
    </aside>
  );
}
