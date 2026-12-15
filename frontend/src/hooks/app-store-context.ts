import { createContext, useContext } from "react";
import type { Store } from "./app-store-provider";

/**
 * The store's context lives in its own module so it keeps one identity while
 * app-store-provider.tsx is edited: hot reload re-runs that file, and a context
 * created there would be replaced while the mounted provider still holds the old one.
 */
export const AppStoreContext = createContext<Store | null>(null);

export function useAppStore() {
  const ctx = useContext(AppStoreContext);
  if (!ctx) throw new Error("useAppStore must be used within AppStoreProvider");
  return ctx;
}
