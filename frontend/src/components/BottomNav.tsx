import { Link, useLocation } from "@tanstack/react-router";
import { Compass, Sparkles, Map, Route, User } from "lucide-react";
import { useI18n } from "@/i18n/context";

export const tabs = [
  { to: "/", labelKey: "discover", icon: Compass },
  { to: "/for-you", labelKey: "forYou", icon: Sparkles },
  { to: "/map", labelKey: "map", icon: Map },
  { to: "/trips", labelKey: "trips", icon: Route },
  { to: "/profile", labelKey: "profile", icon: User },
] as const;

export function BottomNav() {
  const { pathname } = useLocation();
  const { t } = useI18n();

  return (
    <nav className="sticky bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:hidden">
      <div className="grid grid-cols-5">
        {tabs.map(({ to, labelKey, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[10px] transition-colors ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? "stroke-[2.5]" : ""}`} aria-hidden="true" />
              <span className={active ? "font-semibold" : ""}>{t(labelKey)}</span>
            </Link>
          );
        })}
      </div>
      <div style={{ height: "env(safe-area-inset-bottom)" }} />
    </nav>
  );
}
