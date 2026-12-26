import { apiClient } from "@/lib/api-client";

/** Whose notifications this browser receives, so another account signing in doesn't get them. */
const OWNER_KEY = "falcon-push-user";
const WORKER = "/push-sw.js";

export const pushSupported = () =>
  typeof window !== "undefined" &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

/** iPhones and iPads offer push only to sites added to the Home Screen. */
export const needsHomeScreen = () =>
  typeof navigator !== "undefined" &&
  !pushSupported() &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1));

async function currentSubscription(): Promise<PushSubscription | null> {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager.getSubscription()) ?? null;
}

function toBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const raw = atob(base64url.replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function sameKey(subscription: PushSubscription, publicKey: string) {
  const key = subscription.options.applicationServerKey;
  if (!key) return false;
  const a = new Uint8Array(key);
  const b = toBytes(publicKey);
  return a.length === b.length && a.every((byte, i) => byte === b[i]);
}

export async function isPushOn(userId: string): Promise<boolean> {
  if (!pushSupported() || Notification.permission !== "granted") return false;
  return localStorage.getItem(OWNER_KEY) === userId && Boolean(await currentSubscription());
}

async function subscribe(userId: string) {
  const { publicKey } = await apiClient.getPushKey();
  if (!publicKey) throw new Error("Push notifications aren't available yet");
  await navigator.serviceWorker.register(WORKER, { scope: "/" });
  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  // One made with an older server key would never receive anything.
  if (subscription && !sameKey(subscription, publicKey)) {
    await subscription.unsubscribe();
    subscription = null;
  }
  subscription ??= await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: toBytes(publicKey),
  });
  await apiClient.savePushSubscription(subscription.toJSON());
  localStorage.setItem(OWNER_KEY, userId);
}

/** Call from a click: browsers only ask for permission then. */
export async function turnPushOn(userId: string) {
  // First, before anything slow, or Safari no longer counts it as part of the click.
  if ((await Notification.requestPermission()) !== "granted") {
    throw new Error("Allow notifications for this site in your browser settings first");
  }
  await subscribe(userId);
}

export async function turnPushOff() {
  const subscription = await currentSubscription();
  localStorage.removeItem(OWNER_KEY);
  if (!subscription) return;
  // Once unsubscribed here nothing arrives, even if telling the server fails: it drops the
  // browser when the push service reports it gone.
  await subscription.unsubscribe();
  await apiClient.deletePushSubscription(subscription.endpoint).catch(() => undefined);
}

/** After signing in: refreshes this user's subscription, or ends one another account left. */
export async function syncPush(userId: string) {
  const subscription = await currentSubscription();
  if (!subscription) return;
  if (localStorage.getItem(OWNER_KEY) === userId) await subscribe(userId);
  else await turnPushOff();
}
