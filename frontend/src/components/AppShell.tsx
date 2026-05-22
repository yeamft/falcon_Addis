import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { SideNav } from "./SideNav";
import { ThemeToggle } from "./ThemeToggle";
import { LanguageToggle } from "./LanguageToggle";

export function AppShell({
  children,
  hideNav = false,
}: {
  children: ReactNode;
  hideNav?: boolean;
}) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1400px] lg:px-0">
      {!hideNav && <SideNav />}
      <div className="app-frame relative flex min-h-dvh flex-1 flex-col">
        <div
          className={`pointer-events-none absolute right-3 top-3 z-50 flex flex-col items-end gap-2 sm:right-4 ${hideNav ? "" : "lg:hidden"}`}
        >
          <div className="pointer-events-auto flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
        <main className="flex-1 pb-2">{children}</main>
        {!hideNav && <BottomNav />}
      </div>
    </div>
  );
}
