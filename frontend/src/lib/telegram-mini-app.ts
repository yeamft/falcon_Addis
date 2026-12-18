/**
 * Running inside Telegram as a Mini App. Telegram opens the app with `#tgWebAppData=…` in the
 * URL; a tiny script in the page head (TELEGRAM_BOOT_SCRIPT) notices that, remembers it for
 * the tab, and loads Telegram's SDK, so ordinary website visitors never download it.
 * https://core.telegram.org/bots/webapps
 */

/** The parts of Telegram's `window.Telegram.WebApp` this app uses. */
export interface TelegramWebApp {
  initData: string;
  initDataUnsafe: { start_param?: string; user?: { id: number; first_name: string } };
  colorScheme: "light" | "dark";
  themeParams: { bg_color?: string; header_bg_color?: string };
  ready(): void;
  expand(): void;
  setHeaderColor?(color: string): void;
  setBackgroundColor?(color: string): void;
  onEvent(event: "themeChanged", handler: () => void): void;
  offEvent(event: "themeChanged", handler: () => void): void;
  BackButton: {
    show(): void;
    hide(): void;
    onClick(handler: () => void): void;
    offClick(handler: () => void): void;
  };
  openTelegramLink?(url: string): void;
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

const FLAG = "tg-mini-app";
const SDK = "https://telegram.org/js/telegram-web-app.js";

/**
 * Runs in <head> before the app: on a Telegram launch (or a reload of one), loads the SDK.
 * Kept tiny and dependency-free because it runs on every page view.
 */
export const TELEGRAM_BOOT_SCRIPT = `(function(){try{var h=location.hash||"";if(h.indexOf("tgWebAppData")>-1)sessionStorage.setItem("${FLAG}","1");if(sessionStorage.getItem("${FLAG}")!=="1")return;var s=document.createElement("script");s.src="${SDK}";s.async=false;document.head.appendChild(s);}catch(e){}})();`;

/** True when this tab was opened from Telegram as a Mini App. */
export function isTelegramMiniApp(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
}

/** Telegram's WebApp object once the SDK has loaded (it is loaded without blocking). */
export async function telegramWebApp(timeoutMs = 5000): Promise<TelegramWebApp | null> {
  if (!isTelegramMiniApp()) return null;
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const app = window.Telegram?.WebApp;
    if (app) return app;
    await new Promise((r) => setTimeout(r, 50));
  }
  return null;
}

/**
 * Where a Mini App link should land: `startapp=place_tomoca` opens that place,
 * `trip_<id>` a trip, `events` and `places` their lists. Unknown values open the home page.
 */
export function startParamToPath(param: string | undefined | null): string | null {
  if (!param) return null;
  const m = /^(place|event|trip)_([A-Za-z0-9_-]{1,60})$/.exec(param);
  if (m) return m[1] === "trip" ? `/trips/${m[2]}` : `/places/${m[2]}`;
  if (param === "events") return "/events";
  if (param === "places") return "/places";
  if (param === "map") return "/map";
  return null;
}

/** The bot and Mini App names from @BotFather, when configured for this build. */
const BOT = import.meta.env.VITE_TELEGRAM_BOT_USERNAME as string | undefined;
const APP = import.meta.env.VITE_TELEGRAM_APP_NAME as string | undefined;

/**
 * A t.me link that opens the Mini App on a place, event or trip, for sharing in chats and
 * channel posts. Null until the bot is configured.
 */
export function miniAppLink(kind: "place" | "event" | "trip", id: string): string | null {
  if (!BOT || !APP || !/^[A-Za-z0-9_-]{1,60}$/.test(id)) return null;
  return `https://t.me/${BOT}/${APP}?startapp=${kind}_${id}`;
}
