/**
 * Delivers in-app notifications to people's devices as web push messages.
 *
 * Notifications are written inside the transaction of the change they report, so they are sent
 * from here afterwards: every few seconds this picks up committed ones that haven't gone out.
 */
import { sendNotification } from "web-push";
import { env } from "../config/env";
import { notificationsRepo, pushSubscriptionsRepo } from "../repositories";
import { logger } from "./logger";

const INTERVAL_MS = 5_000;
/** Older ones (the server was down) are only shown in the app. */
const MAX_AGE_MS = 60 * 60_000;
/** How long the push service keeps a message for a device that is offline. */
const TTL_SECONDS = 24 * 60 * 60;

const httpsUrl = (url: string) => (url.startsWith("https://") ? url : "");
const subject = () => env.VAPID_SUBJECT || httpsUrl(env.APP_URL) || httpsUrl(env.PUBLIC_URL);

export const pushEnabled = () => Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY && subject());

/** Browsers' push services. The server posts to these addresses, so clients can't choose others. */
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/, // Chrome, Edge on Android, Samsung Internet
  /^jmt17\.google\.com$/, // some Chrome versions
  /^updates\.push\.services\.mozilla\.com$/, // Firefox
  /^[a-z0-9-]+\.notify\.windows\.com$/, // Edge
  /^([a-z0-9-]+\.)?push\.apple\.com$/, // Safari
];

export function isPushEndpoint(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !url.port &&
      !url.username &&
      !url.password &&
      PUSH_HOSTS.some((host) => host.test(url.hostname))
    );
  } catch {
    return false;
  }
}

export type PushSender = (
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } },
  payload: string,
) => Promise<unknown>;

const sendWebPush: PushSender = (subscription, payload) =>
  sendNotification(subscription, payload, {
    vapidDetails: { subject: subject(), publicKey: env.VAPID_PUBLIC_KEY, privateKey: env.VAPID_PRIVATE_KEY },
    TTL: TTL_SECONDS,
    timeout: 10_000,
  });

/** Sends what is waiting, once each. Returns how many messages push services accepted. */
export async function deliverNotifications(send: PushSender = sendWebPush, now = new Date()): Promise<number> {
  const waiting = await notificationsRepo.claimForPush(new Date(now.getTime() - MAX_AGE_MS));
  if (!waiting.length) return 0;
  const devices = await pushSubscriptionsRepo.forUsers([...new Set(waiting.map((n) => n.userId))]);

  const messages = waiting.flatMap((n) => {
    // Push services limit messages to about 4 KB; the full text is in the app.
    const payload = JSON.stringify({ id: n.id, title: n.title.slice(0, 120), body: n.body.slice(0, 300), link: n.link });
    return devices.filter((d) => d.userId === n.userId).map((device) => ({ device, payload }));
  });
  const results = await Promise.all(
    messages.map(async ({ device, payload }) => {
      try {
        await send({ endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } }, payload);
        return true;
      } catch (err) {
        const status = (err as { statusCode?: number }).statusCode;
        // The browser unsubscribed, or was uninstalled.
        if (status === 404 || status === 410) await pushSubscriptionsRepo.forget(device.id);
        else logger.warn({ status, err: (err as Error).message }, "Push message wasn't delivered");
        return false;
      }
    }),
  );
  return results.filter(Boolean).length;
}

let timer: NodeJS.Timeout | null = null;
let current: Promise<unknown> | null = null;

export function startPushDelivery(): void {
  if (!pushEnabled()) {
    logger.info("Push notifications are off: set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT");
    return;
  }
  timer = setInterval(() => {
    // One run at a time, however slow the push services are.
    current ??= deliverNotifications()
      .catch((err) => logger.error({ err: (err as Error).message }, "Push delivery failed"))
      .finally(() => {
        current = null;
      });
  }, INTERVAL_MS);
  timer.unref();
}

export async function stopPushDelivery(): Promise<void> {
  if (timer) clearInterval(timer);
  timer = null;
  await current;
}
