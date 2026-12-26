/* Shows push messages from the API (backend/src/lib/push.ts) and opens the app when tapped. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data ? event.data.json() : {};
  } catch {
    // Not ours; still show something, as browsers require for every push.
  }
  event.waitUntil(
    self.registration.showNotification(message.title || "New notification", {
      body: message.body || "",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: message.id,
      data: { link: message.link || "/dashboard#notifications" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  let url = new URL(event.notification.data?.link || "/", self.location.origin);
  if (url.origin !== self.location.origin) url = new URL("/", self.location.origin);
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) {
        try {
          await client.focus();
          await client.navigate(url.href);
          return;
        } catch {
          // This tab can't be steered (e.g. not controlled yet): try the next, or open a new one.
        }
      }
      await self.clients.openWindow(url.href);
    })(),
  );
});
