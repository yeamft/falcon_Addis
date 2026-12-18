import { describe, expect, it } from "vitest";
import { DEMO } from "../src/db/seed";
import { api, as, demo, login } from "./helpers";

async function newCustomer(tag: string) {
  const email = `${tag}-${Date.now()}@example.com`;
  const res = await api().post("/api/auth/register").send({ name: `User ${tag}`, email, password: "password123" });
  expect(res.status).toBe(201);
  return { email, token: res.body.token as string, id: res.body.user.id as string };
}

describe("admin: users", () => {
  it("lists, searches and filters users with cursor paging", async () => {
    const admin = await demo.admin();
    const first = await api().get("/api/admin/users").query({ limit: 2 }).set(as(admin));
    expect(first.status).toBe(200);
    expect(first.body.users).toHaveLength(2);
    expect(first.body.users[0].passwordHash).toBeUndefined();
    const second = await api().get("/api/admin/users").query({ limit: 2, cursor: first.body.nextCursor }).set(as(admin));
    expect(second.body.users[0].id).not.toBe(first.body.users[0].id);

    const scouts = await api().get("/api/admin/users").query({ role: "scout" }).set(as(admin));
    expect(scouts.body.users.every((u: { role: string }) => u.role === "scout")).toBe(true);
    const search = await api().get("/api/admin/users").query({ q: "organizer@" }).set(as(admin));
    expect(search.body.users.map((u: { email: string }) => u.email)).toEqual(["organizer@addiscompass.et"]);
  });

  it("is admin-only", async () => {
    expect((await api().get("/api/admin/users").set(as(await demo.customer()))).status).toBe(403);
  });

  it("changes roles, but not your own", async () => {
    const admin = await demo.admin();
    const user = await newCustomer("role");
    const res = await api().patch(`/api/admin/users/${user.id}/role`).set(as(admin)).send({ role: "scout" });
    expect(res.body.user.role).toBe("scout");
    // The new role applies to the existing token straight away.
    expect((await api().get("/api/scout/me").set(as(user.token))).status).toBe(200);
    expect((await api().patch(`/api/admin/users/${DEMO.admin}/role`).set(as(admin)).send({ role: "customer" })).status).toBe(400);
  });

  it("signs a user out everywhere", async () => {
    const user = await newCustomer("revoke");
    expect((await api().post(`/api/admin/users/${user.id}/revoke-sessions`).set(as(await demo.admin()))).status).toBe(204);
    expect((await api().get("/api/auth/me").set(as(user.token))).status).toBe(401);
    expect((await api().get("/api/auth/me").set(as(await login(user.email, "password123")))).status).toBe(200);
  });
});

describe("admin: listings", () => {
  it("rejects a pending listing and tells its creator", async () => {
    const admin = await demo.admin();
    const scout = await demo.scout();
    const created = await api().post("/api/places").set(as(scout)).send({ name: "Corner Kiosk", neighborhood: "Piazza", category: "Cafe" });
    expect(created.body.place.status).toBe("pending");
    const res = await api().post(`/api/admin/places/${created.body.place.id}/reject`).set(as(admin)).send({ note: "Duplicate of Tomoca" });
    expect(res.body.place.status).toBe("archived");
    const inbox = await api().get("/api/me/notifications").set(as(scout));
    expect(inbox.body.notifications[0].body).toContain("Duplicate of Tomoca");
    // Only pending listings can be rejected.
    expect((await api().post(`/api/admin/places/${created.body.place.id}/reject`).set(as(admin)).send({})).status).toBe(404);
  });

  it("moves a listing to an organization and deletes listings", async () => {
    const admin = await demo.admin();
    const created = await api().post("/api/places").set(as(admin)).send({ name: "Unity Park", neighborhood: "Arat Kilo", category: "Park" });
    const id = created.body.place.id;
    const moved = await api().patch(`/api/places/${id}`).set(as(admin)).send({ organizationId: DEMO.bizOrg, latitude: 9.02, longitude: 38.76 });
    expect(moved.body.place.organizationId).toBe(DEMO.bizOrg);
    expect(moved.body.place.latitude).toBe(9.02);
    // A business owner can't move listings between organizations.
    expect((await api().patch(`/api/places/${id}`).set(as(await demo.business())).send({ organizationId: null })).status).toBe(403);

    expect((await api().delete(`/api/admin/places/${id}`).set(as(admin))).status).toBe(204);
    expect((await api().get(`/api/places/${id}`)).status).toBe(404);
    expect((await api().delete(`/api/admin/places/${id}`).set(as(admin))).status).toBe(404);
  });
});

describe("admin: scouting", () => {
  it("creates and cancels bounties", async () => {
    const admin = await demo.admin();
    const created = await api().post("/api/admin/bounties").set(as(admin)).send({ title: "Check opening hours", neighborhood: "Bole", reward: 30, placeId: "tomoca" });
    expect(created.status).toBe(201);
    expect((await api().post("/api/admin/bounties").set(as(admin)).send({ title: "Bad place", neighborhood: "Bole", reward: 30, placeId: "nope" })).status).toBe(400);
    expect((await api().delete(`/api/admin/bounties/${created.body.bounty.id}`).set(as(admin))).status).toBe(204);
    const list = (await api().get("/api/scout/bounties")).body.bounties;
    expect(list.some((b: { id: string }) => b.id === created.body.bounty.id)).toBe(false);
  });

  it("rejects a submission back to the scout, then approval pays points", async () => {
    const admin = await demo.admin();
    const scout = await demo.scout();
    const bounty = (await api().post("/api/admin/bounties").set(as(admin)).send({ title: "Photo the gate", neighborhood: "Entoto", reward: 50 })).body.bounty;
    await api().post(`/api/scout/bounties/${bounty.id}/claim`).set(as(scout));
    const sub1 = (await api().post(`/api/scout/bounties/${bounty.id}/submit`).set(as(scout)).send({ note: "Blurry photo" })).body.submission;

    const rejected = await api().post(`/api/admin/submissions/${sub1.id}/reject`).set(as(admin)).send({ note: "Too blurry" });
    expect(rejected.body.submission.status).toBe("rejected");
    expect(rejected.body.submission.reviewNote).toBe("Too blurry");

    const before = (await api().get("/api/scout/me").set(as(scout))).body.points;
    const sub2 = (await api().post(`/api/scout/bounties/${bounty.id}/submit`).set(as(scout)).send({ note: "Sharp photo" })).body.submission;
    expect((await api().post(`/api/admin/submissions/${sub2.id}/approve`).set(as(admin))).status).toBe(200);
    const after = await api().get("/api/scout/me").set(as(scout));
    expect(after.body.points).toBe(before + 50);
    expect(after.body.accuracy).not.toBeNull();
  });
});

describe("admin: reviews", () => {
  it("lists and deletes reviews, keeping the place rating in step", async () => {
    const admin = await demo.admin();
    const user = await newCustomer("review");
    await api().post("/api/me/reviews").set(as(user.token)).send({ placeId: "national-museum", text: "Spam spam spam", rating: 1 });
    const before = (await api().get("/api/places/national-museum")).body.place.reviewCount;

    const list = await api().get("/api/admin/reviews").query({ q: "spam spam" }).set(as(admin));
    expect(list.body.reviews).toHaveLength(1);
    expect((await api().delete(`/api/admin/reviews/${list.body.reviews[0].id}`).set(as(admin))).status).toBe(204);
    expect((await api().get("/api/places/national-museum")).body.place.reviewCount).toBe(before - 1);
  });
});

describe("account", () => {
  it("updates the profile and merges preferences", async () => {
    const user = await newCustomer("profile");
    await api().patch("/api/me").set(as(user.token)).send({ bio: "Coffee first", preferences: { interests: ["jazz"] } });
    const res = await api().patch("/api/me").set(as(user.token)).send({ preferences: { budget: 500 }, neighborhood: "" });
    expect(res.body.user.bio).toBe("Coffee first");
    expect(res.body.user.preferences).toEqual({ interests: ["jazz"], budget: 500 });
    expect(res.body.user.neighborhood).toBeUndefined();
    expect((await api().patch("/api/me").set(as(user.token)).send({})).status).toBe(400);
  });

  it("changes the password and ends other sessions", async () => {
    const user = await newCustomer("pw");
    const wrong = await api().post("/api/auth/change-password").set(as(user.token)).send({ currentPassword: "nope", newPassword: "newpassword1" });
    expect(wrong.status).toBe(401);
    const ok = await api().post("/api/auth/change-password").set(as(user.token)).send({ currentPassword: "password123", newPassword: "newpassword1" });
    expect(ok.status).toBe(200);
    expect((await api().get("/api/auth/me").set(as(user.token))).status).toBe(401);
    expect((await api().get("/api/auth/me").set(as(ok.body.token))).status).toBe(200);
    await login(user.email, "newpassword1");
  });

  it("keeps trip budgets and cost settings", async () => {
    const user = await newCustomer("trip");
    const created = await api().post("/api/trips").set(as(user.token)).send({ title: "Weekend", stopPlaceIds: ["tomoca"], budget: 1500, costSettings: { people: 2 } });
    expect(created.body.trip).toMatchObject({ budget: 1500, costSettings: { people: 2 } });
    const updated = await api().patch(`/api/trips/${created.body.trip.id}`).set(as(user.token)).send({ budget: null });
    expect(updated.body.trip.budget).toBeUndefined();
    expect(updated.body.trip.stopPlaceIds).toEqual(["tomoca"]);
  });

  it("records recently viewed places and manages notifications", async () => {
    const user = await newCustomer("recent");
    await api().post("/api/places/tomoca/track").set(as(user.token)).send({ metric: "views" });
    await api().post("/api/places/entoto-park/track").set(as(user.token)).send({ metric: "views" });
    expect((await api().get("/api/me/activity").set(as(user.token))).body.recentPlaceIds.slice(0, 2)).toEqual(["entoto-park", "tomoca"]);

    // Adding someone to a team notifies them.
    await api().post(`/api/organizations/${DEMO.bizOrg}/members`).set(as(await demo.business())).send({ email: user.email, role: "viewer" });
    const inbox = await api().get("/api/me/notifications").set(as(user.token));
    expect(inbox.body.unread).toBe(1);
    await api().post(`/api/me/notifications/${inbox.body.notifications[0].id}/read`).set(as(user.token));
    expect((await api().get("/api/me/notifications").set(as(user.token))).body.unread).toBe(0);
  });

  it("deletes an account after checking the password", async () => {
    const user = await newCustomer("delete");
    expect((await api().delete("/api/me").set(as(user.token)).send({ password: "wrong" })).status).toBe(401);
    expect((await api().delete("/api/me").set(as(user.token)).send({ password: "password123" })).status).toBe(204);
    expect((await api().post("/api/auth/login").send({ email: user.email, password: "password123" })).status).toBe(401);
    // Organization owners must hand over first.
    expect((await api().delete("/api/me").set(as(await demo.business())).send({ password: "business123" })).status).toBe(409);
  });
});
