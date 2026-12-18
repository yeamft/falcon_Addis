import { describe, expect, it } from "vitest";
import { DEMO } from "../src/db/seed";
import { api, as, demo, login } from "./helpers";

describe("multi-tenant isolation", () => {
  it("lets an organization edit its own listing", async () => {
    const res = await api()
      .patch("/api/places/yod-abyssinia")
      .set(as(await demo.business()))
      .send({ description: "Updated by the venue" });
    expect(res.status).toBe(200);
    expect(res.body.place.description).toBe("Updated by the venue");
  });

  it("blocks editing another tenant's listing, its prices and its live status", async () => {
    const organizer = await demo.organizer(); // member of Addis Live, not Bole Hospitality
    expect((await api().patch("/api/places/yod-abyssinia").set(as(organizer)).send({ name: "Hijacked" })).status).toBe(404);
    expect(
      (await api().post("/api/places/yod-abyssinia/prices").set(as(organizer)).send({ label: "x", pricingType: "FREE" })).status,
    ).toBe(404);
    expect((await api().patch("/api/business/listings/yod-abyssinia").set(as(organizer)).send({ isOpen: false })).status).toBe(404);
    expect((await api().get(`/api/organizations/${DEMO.bizOrg}/members`).set(as(organizer))).status).toBe(404);
  });

  it("puts new listings in the caller's organization", async () => {
    const res = await api()
      .post("/api/places")
      .set(as(await demo.organizer()))
      .send({ name: "Jazz Brunch", neighborhood: "Bole", category: "Event", eventDate: "Sun · 11:00" });
    expect(res.status).toBe(201);
    expect(res.body.place.organizationId).toBe(DEMO.eventsOrg);
  });

  it("refuses to create a listing in an organization the caller is not in", async () => {
    const res = await api()
      .post("/api/places")
      .set(as(await demo.business()))
      .set("X-Organization-Id", DEMO.eventsOrg)
      .send({ name: "Sneaky Cafe", neighborhood: "Bole", category: "Cafe" });
    expect(res.status).toBe(404);
  });

  it("enforces member roles: viewers read, editors edit, admins manage the team", async () => {
    const owner = await demo.business();
    await api().post("/api/auth/register").send({ name: "Viewer", email: "viewer@example.com", password: "long-enough" });
    const add = await api()
      .post(`/api/organizations/${DEMO.bizOrg}/members`)
      .set(as(owner))
      .send({ email: "viewer@example.com", role: "viewer" });
    expect(add.status).toBe(201);

    const viewer = await login("viewer@example.com", "long-enough");
    expect((await api().get(`/api/organizations/${DEMO.bizOrg}/places`).set(as(viewer))).status).toBe(200);
    expect((await api().patch("/api/places/kaldis-bole").set(as(viewer)).send({ name: "Nope" })).status).toBe(403);
    expect(
      (await api().post(`/api/organizations/${DEMO.bizOrg}/members`).set(as(viewer)).send({ email: "new@example.com" })).status,
    ).toBe(403);
  });

  it("never leaves an organization without an owner", async () => {
    const res = await api()
      .patch(`/api/organizations/${DEMO.bizOrg}/members/${DEMO.business}`)
      .set(as(await demo.business()))
      .send({ role: "editor" });
    expect(res.status).toBe(400);
  });

  it("hides a suspended tenant's listings and makes it read-only", async () => {
    const admin = await demo.admin();
    const organizer = await demo.organizer();
    expect((await api().post(`/api/admin/organizations/${DEMO.eventsOrg}/suspend`).set(as(admin))).status).toBe(200);

    const list = await api().get("/api/places?kind=event");
    expect(list.body.places.some((p: { organizationId?: string }) => p.organizationId === DEMO.eventsOrg)).toBe(false);
    expect((await api().patch("/api/places/jazz-night").set(as(organizer)).send({ eventPrice: "1 ETB" })).status).toBe(403);

    await api().post(`/api/admin/organizations/${DEMO.eventsOrg}/unsuspend`).set(as(admin));
    expect((await api().patch("/api/places/jazz-night").set(as(organizer)).send({ eventPrice: "600 ETB" })).status).toBe(200);
  });

  it("approving a business application creates the account and its organization", async () => {
    const admin = await demo.admin();
    const pending = (await api().get("/api/admin/dashboard").set(as(admin))).body.roleApplications[0];
    const res = await api().post(`/api/admin/role-applications/${pending.id}/approve`).set(as(admin));
    expect(res.status).toBe(200);
    expect(res.body.organization.name).toBe("Lalibela Kitchen");

    const me = await api().post("/api/auth/login").send({ email: pending.email, password: "business123" });
    expect(me.body.user.organizations[0]).toMatchObject({ name: "Lalibela Kitchen", role: "owner" });

    expect((await api().post(`/api/admin/role-applications/${pending.id}/approve`).set(as(admin))).status).toBe(404);
  });

  it("lists organizations with team and listing counts for admins", async () => {
    const res = await api().get("/api/admin/organizations").set(as(await demo.admin()));
    expect(res.status).toBe(200);
    const biz = res.body.organizations.find((o: { id: string }) => o.id === DEMO.bizOrg);
    expect(biz).toMatchObject({ name: "Bole Hospitality Group", listings: expect.any(Number) });
    expect(biz.members).toBeGreaterThanOrEqual(1);
    expect((await api().get("/api/admin/organizations").set(as(await demo.business()))).status).toBe(403);
  });

  it("records an audit trail per organization", async () => {
    const res = await api().get(`/api/organizations/${DEMO.bizOrg}/audit`).set(as(await demo.business()));
    expect(res.status).toBe(200);
    expect(res.body.entries.map((e: { action: string }) => e.action)).toContain("place.updated");
  });
});
