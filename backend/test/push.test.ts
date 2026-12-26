import { describe, expect, it } from "vitest";
import { DEMO } from "../src/db/seed";
import { deliverNotifications, isPushEndpoint, type PushSender } from "../src/lib/push";
import { notificationsRepo, pushSubscriptionsRepo } from "../src/repositories";
import { api, as, demo } from "./helpers";

const keys = {
  p256dh: "BL7ELU24fJTAlH5Kyl8N6BDCac8u8li_U5PIwG963MOvdYs9s7LSzj8x_7v7RFdLZ9Eap50PiiyF5K0TDAis7t0",
  auth: "juarI8x__VnHvsOgfeAPHg",
};
const url = (name: string) => `https://fcm.googleapis.com/fcm/send/${name}`;
const subscribe = async (token: string, endpoint: string) =>
  api().post("/api/me/push/subscriptions").set(as(token)).send({ endpoint, keys });
const notify = (userId: string, title = "Hello") =>
  notificationsRepo.create({ userId, title, body: "A body", link: "/scout" });

function recorder() {
  const sent: { endpoint: string; payload: { title: string; link: string } }[] = [];
  const send: PushSender = async (sub, payload) => void sent.push({ endpoint: sub.endpoint, payload: JSON.parse(payload) });
  return { sent, send };
}

describe("push notifications", () => {
  it("needs a sign-in and offers the public key", async () => {
    expect((await api().get("/api/me/push")).status).toBe(401);
    expect((await api().get("/api/me/push").set(as(await demo.scout()))).body.publicKey).toMatch(/^B/);
  });

  it("only accepts real push services", async () => {
    expect(isPushEndpoint("https://web.push.apple.com/abc")).toBe(true);
    expect(isPushEndpoint("https://wns2-par02p.notify.windows.com/w/?token=x")).toBe(true);
    const token = await demo.scout();
    for (const bad of ["http://fcm.googleapis.com/x", "https://localhost/x", "https://fcm.googleapis.com.evil.com/x", "https://fcm.googleapis.com:8443/x"]) {
      expect((await subscribe(token, bad)).status).toBe(400);
    }
  });

  it("sends each notification once, only to its user's devices", async () => {
    expect((await subscribe(await demo.scout(), url("scout-1"))).status).toBe(204);
    expect((await subscribe(await demo.scout(), url("scout-2"))).status).toBe(204);
    expect((await subscribe(await demo.customer(), url("customer"))).status).toBe(204);
    await notify(DEMO.scout, "For the scout");
    const { sent, send } = recorder();
    expect(await deliverNotifications(send)).toBe(2);
    expect(sent.map((s) => s.endpoint).sort()).toEqual([url("scout-1"), url("scout-2")]);
    expect(sent[0].payload).toMatchObject({ title: "For the scout", link: "/scout" });
    expect(await deliverNotifications(send)).toBe(0);
  });

  it("doesn't send notifications that are read or old", async () => {
    await notify(DEMO.scout);
    await notificationsRepo.markAllRead(DEMO.scout);
    const { send } = recorder();
    expect(await deliverNotifications(send)).toBe(0);
    await notify(DEMO.scout);
    expect(await deliverNotifications(send, new Date(Date.now() + 2 * 3600_000))).toBe(0);
    await notificationsRepo.markAllRead(DEMO.scout);
  });

  it("stops after unsubscribing, and moves a browser to the user who subscribes on it next", async () => {
    const res = await api()
      .delete("/api/me/push/subscriptions")
      .set(as(await demo.scout()))
      .send({ endpoint: url("scout-2") });
    expect(res.status).toBe(204);
    await subscribe(await demo.customer(), url("scout-1"));
    await notify(DEMO.scout);
    const { send } = recorder();
    expect(await deliverNotifications(send)).toBe(0);
  });

  it("forgets browsers that are gone but keeps them after a temporary failure", async () => {
    const failing = (statusCode: number): PushSender => async () => {
      throw Object.assign(new Error("nope"), { statusCode });
    };
    const before = (await pushSubscriptionsRepo.forUsers([DEMO.customer])).length;
    expect(before).toBeGreaterThan(0);
    await notify(DEMO.customer);
    await deliverNotifications(failing(503));
    expect(await pushSubscriptionsRepo.forUsers([DEMO.customer])).toHaveLength(before);
    await notify(DEMO.customer);
    await deliverNotifications(failing(410));
    expect(await pushSubscriptionsRepo.forUsers([DEMO.customer])).toHaveLength(0);
  });
});
