import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

export function AppShell({
  children,
  hideNav = false,
}: {
  children: ReactNode;
  hideNav?: boolean;
}) {
  return (
    <div className="app-frame flex min-h-dvh flex-col">
      <main className="flex-1 pb-2">{children}</main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
