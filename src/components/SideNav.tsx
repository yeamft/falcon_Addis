import { Link, useLocation } from "@tanstack/react-router";
import { Compass } from "lucide-react";
import { tabs } from "./BottomNav";

export function SideNav() {
  const { pathname } = useLocation();
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-card/50 px-5 py-6 lg:flex">
      <Link to="/" className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Compass className="h-5 w-5" />
        </div>
        <div>
          <p className="font-display text-base font-bold leading-none">Addis Compass</p>
          <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">
            Discover · Navigate
          </p>
        </div>
      </Link>

      <nav className="mt-8 space-y-1">
        {tabs.map(({ to, label, icon: Icon }) => {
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
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl bg-gradient-to-br from-primary/10 to-accent p-4">
        <p className="font-display text-sm font-bold">Become a Scout</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Help others find hidden gems and earn local credit.
        </p>
        <Link
          to="/scout"
          className="mt-3 inline-block text-xs font-semibold text-primary"
        >
          Learn more →
        </Link>
      </div>
    </aside>
  );
}
