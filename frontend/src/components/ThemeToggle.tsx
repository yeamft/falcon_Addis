import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/hooks/use-app-store";

function subscribeSystemTheme(cb: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getSystemDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Resolves whether dark mode is active (handles `system` + hydration). */
function useResolvedDark(theme: "light" | "dark" | "system"): boolean {
  return useSyncExternalStore(
    theme === "system" ? subscribeSystemTheme : () => () => {},
    () => (theme === "dark" ? true : theme === "light" ? false : getSystemDark()),
    () => theme === "dark",
  );
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useAppStore();
  const isDark = useResolvedDark(theme);

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-sm backdrop-blur transition hover:bg-accent",
        className,
      )}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      {isDark ? <Sun className="h-5 w-5" strokeWidth={2} /> : <Moon className="h-5 w-5" strokeWidth={2} />}
    </button>
  );
}
