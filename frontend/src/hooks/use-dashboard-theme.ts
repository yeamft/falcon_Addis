import { useCallback, useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { useAppStore } from "@/hooks/use-app-store";

/**
 * The dashboards' light/dark theme. It is stored apart from the public site's theme, so the
 * site's toggle never changes a dashboard and the dashboard's toggle never changes the site.
 */
export type DashboardTheme = "light" | "dark";

const KEY = "portal-theme";
const EVENT = "portal-theme-change";

function read(): DashboardTheme {
  if (typeof window === "undefined") return "light";
  return window.localStorage.getItem(KEY) === "dark" ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useDashboardTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => "light" as const);
  const setTheme = useCallback((next: DashboardTheme) => {
    window.localStorage.setItem(KEY, next);
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [theme, setTheme] as const;
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * While a dashboard is mounted, put its theme on <html> (where shadcn popovers and dialogs
 * read it). On leaving, hand <html> back to the public site's theme.
 */
export function useApplyDashboardTheme(theme: DashboardTheme) {
  const { theme: siteTheme } = useAppStore();

  const apply = useCallback(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  // Layout effect: no flash. Passive effect too: the store provider applies the site theme in
  // its own layout effect on first load, which runs after ours (parents run after children).
  useIsoLayoutEffect(apply, [apply, siteTheme]);
  useEffect(apply, [apply, siteTheme]);

  useEffect(
    () => () => {
      const dark =
        siteTheme === "dark" ||
        (siteTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      document.documentElement.classList.toggle("dark", dark);
    },
    [siteTheme],
  );
}
