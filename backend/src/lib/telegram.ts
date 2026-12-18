import { createHmac, timingSafeEqual } from "node:crypto";

/** The Telegram user a Mini App launch was signed for. */
export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  photo_url?: string;
}

export interface TelegramLaunch {
  user: TelegramUser;
  /** The `startapp` value of the link that opened the Mini App (e.g. "place_tomoca"). */
  startParam?: string;
  authDate: Date;
}

/**
 * Checks the `initData` a Telegram Mini App receives, as Telegram documents it: an HMAC of
 * the other fields keyed with HMAC("WebAppData", bot token). Returns the launch, or null when
 * the data wasn't signed with this bot's token or is older than `maxAgeSeconds`.
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
export function verifyTelegramInitData(
  initData: string,
  botToken: string,
  maxAgeSeconds = 24 * 3600,
  now = Date.now(),
): TelegramLaunch | null {
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash || !/^[0-9a-f]{64}$/.test(hash)) return null;
  params.delete("hash");

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const expected = createHmac("sha256", secret).update(dataCheckString).digest();
  if (!timingSafeEqual(expected, Buffer.from(hash, "hex"))) return null;

  const authDate = Number(params.get("auth_date"));
  if (!Number.isFinite(authDate) || now / 1000 - authDate > maxAgeSeconds) return null;

  let user: TelegramUser;
  try {
    user = JSON.parse(params.get("user") ?? "");
  } catch {
    return null;
  }
  if (!user || typeof user.id !== "number" || typeof user.first_name !== "string") return null;

  return { user, startParam: params.get("start_param") ?? undefined, authDate: new Date(authDate * 1000) };
}

/** Signs launch data like Telegram does; for tests and local development tools. */
export function signTelegramInitData(fields: Record<string, string>, botToken: string): string {
  const dataCheckString = Object.entries(fields)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const hash = createHmac("sha256", secret).update(dataCheckString).digest("hex");
  return new URLSearchParams({ ...fields, hash }).toString();
}
