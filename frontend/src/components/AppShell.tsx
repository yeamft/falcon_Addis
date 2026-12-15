import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { SideNav } from "./SideNav";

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
        <main className="flex-1 pb-2">{children}</main>
        {!hideNav && <BottomNav />}
      </div>
    </div>
  );
}
