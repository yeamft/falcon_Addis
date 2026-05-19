import { Link, useLocation } from "@tanstack/react-router";
import { Compass, Calendar, Map, User, Sparkles } from "lucide-react";

const tabs = [
  { to: "/", label: "Discover", icon: Compass },
  { to: "/events", label: "Events", icon: Calendar },
  { to: "/scout", label: "Scout", icon: Sparkles },
  { to: "/profile", label: "You", icon: User },
] as const;

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="sticky bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="grid grid-cols-4">
        {tabs.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-1 py-3 text-xs transition-colors ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon
                className={`h-5 w-5 ${active ? "stroke-[2.5]" : ""}`}
                aria-hidden="true"
              />
              <span className={active ? "font-semibold" : ""}>{label}</span>
            </Link>
          );
        })}
      </div>
      <div style={{ height: "env(safe-area-inset-bottom)" }} />
    </nav>
  );
}
