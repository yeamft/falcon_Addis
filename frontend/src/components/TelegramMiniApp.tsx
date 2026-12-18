import { useEffect, useRef } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { toast } from "sonner";
import { useAppStore } from "@/hooks/use-app-store";
import {
  isTelegramMiniApp,
  startParamToPath,
  telegramWebApp,
  type TelegramWebApp,
} from "@/lib/telegram-mini-app";

const START_HANDLED = "tg-start-handled";

/**
 * Makes the app behave like a Telegram Mini App when Telegram opened it: signs the person in
 * with their Telegram account, follows Telegram's light/dark theme, uses Telegram's back
 * button, and opens the place, event or trip a `startapp` link points to. Renders nothing,
 * and does nothing on the ordinary website.
 */
export function TelegramMiniApp() {
  const { user, signInWithTelegram, setTheme } = useAppStore();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const app = useRef<TelegramWebApp | null>(null);
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Launch: SDK, theme, sign-in, deep link.
  useEffect(() => {
    if (!isTelegramMiniApp()) return;
    let cancelled = false;
    const onTheme = () => app.current && setTheme(app.current.colorScheme);

    void (async () => {
      const tg = await telegramWebApp();
      if (!tg || cancelled) return;
      app.current = tg;
      tg.ready();
      tg.expand();
      setTheme(tg.colorScheme);
      tg.onEvent("themeChanged", onTheme);

      if (!userRef.current && tg.initData) {
        try {
          await signInWithTelegram(tg.initData);
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Couldn't sign in with Telegram");
        }
      }

      // Open the link's target once per launch, not again on reloads.
      let handled = false;
      try {
        handled = sessionStorage.getItem(START_HANDLED) === "1";
        sessionStorage.setItem(START_HANDLED, "1");
      } catch {
        /* storage unavailable */
      }
      const target = startParamToPath(tg.initDataUnsafe.start_param);
      if (!handled && target && !cancelled) void navigate({ to: target });
    })();

    return () => {
      cancelled = true;
      app.current?.offEvent("themeChanged", onTheme);
    };
    // Runs once per launch; the store functions are stable enough for that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Telegram's back button instead of our own, everywhere but the home page.
  useEffect(() => {
    const tg = app.current;
    if (!tg) return;
    const back = () => window.history.back();
    if (pathname === "/") {
      tg.BackButton.hide();
      return;
    }
    tg.BackButton.show();
    tg.BackButton.onClick(back);
    return () => tg.BackButton.offClick(back);
  }, [pathname, user]);

  return null;
}
