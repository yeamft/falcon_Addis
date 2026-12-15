import { Link, useLocation } from "@tanstack/react-router";
import { CalendarDays, Compass, Map, Route, User } from "lucide-react";
import { useI18n } from "@/i18n/context";

export const tabs = [
  { to: "/", labelKey: "discover", icon: Compass },
  { to: "/events", labelKey: "events", icon: CalendarDays },
  { to: "/map", labelKey: "map", icon: Map },
  { to: "/trips", labelKey: "trips", icon: Route },
  { to: "/profile", labelKey: "profile", icon: User },
] as const;

export function BottomNav() {
  const { pathname } = useLocation();
  const { t } = useI18n();

  return (
    <nav className="sticky bottom-0 z-40 border-t border-border bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75 lg:hidden">
      <div className="grid grid-cols-5">
        {tabs.map(({ to, labelKey, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center gap-1 pb-2 pt-2 text-[11px] font-medium transition-colors ${
                active ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              <span
                className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                  active ? "bg-primary/15 text-primary" : ""
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? "stroke-[2.25]" : ""}`} aria-hidden="true" />
              </span>
              <span className={active ? "font-semibold" : ""}>{t(labelKey)}</span>
            </Link>
          );
        })}
      </div>
      <div style={{ height: "env(safe-area-inset-bottom)" }} />
    </nav>
  );
}
