import { describe, expect, it } from "vitest";
import { api, as, demo } from "./helpers";

describe("places", () => {
  it("pages through every active place exactly once", async () => {
    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const res = await api()
        .get("/api/places")
        .query({ limit: 4, ...(cursor ? { cursor } : {}) });
      expect(res.status).toBe(200);
      seen.push(...res.body.places.map((p: { id: string }) => p.id));
      cursor = res.body.nextCursor;
    } while (cursor);
    const all = (await api().get("/api/places").query({ limit: 500 })).body.places.map((p: { id: string }) => p.id);
    expect(seen).toEqual(all);
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen).not.toContain("abuna-petros-cafe"); // pending
  });

  it("filters and searches, treating wildcards literally", async () => {
    const cafes = (await api().get("/api/places").query({ category: "Cafe" })).body.places;
    expect(cafes.length).toBeGreaterThan(0);
    expect(cafes.every((p: { category: string }) => p.category === "Cafe")).toBe(true);
    expect((await api().get("/api/places").query({ q: "tomoca" })).body.places[0].id).toBe("tomoca");
    expect((await api().get("/api/places").query({ q: "%" })).body.places).toHaveLength(0);
  });

  it("rejects bad query params", async () => {
    expect((await api().get("/api/places").query({ limit: 100000 })).status).toBe(400);
  });

  it("hides pending places from the public but shows them to their creator", async () => {
    expect((await api().get("/api/places/abuna-petros-cafe")).status).toBe(404);
    expect((await api().get("/api/places/abuna-petros-cafe").set(as(await demo.scout()))).status).toBe(200);
  });

  it("validates price rules and stores FREE as zero", async () => {
    const token = await demo.business();
    const bad = await api()
      .post("/api/places/kaldis-bole/prices")
      .set(as(token))
      .send({ label: "Bad", pricingType: "RANGE", minPrice: 500, maxPrice: 100 });
    expect(bad.status).toBe(400);

    const free = await api().post("/api/places/kaldis-bole/prices").set(as(token)).send({ label: "Wifi", pricingType: "FREE" });
    expect(free.status).toBe(201);
    expect(free.body.price).toMatchObject({ minPrice: 0, maxPrice: 0, source: "business", verificationStatus: "owner_reported" });

    expect((await api().delete(`/api/places/kaldis-bole/prices/${free.body.price.id}`).set(as(token))).status).toBe(204);
  });

  it("keeps one review per person and a correct average", async () => {
    const token = await demo.customer();
    await api().post("/api/me/reviews").set(as(token)).send({ placeId: "tomoca", text: "Great coffee", rating: 5 });
    await api().post("/api/me/reviews").set(as(token)).send({ placeId: "tomoca", text: "Still good", rating: 3 });
    const place = (await api().get("/api/places/tomoca")).body.place;
    expect(place.reviewCount).toBe(1);
    expect(place.rating).toBe(3);
  });

  it("counts concurrent analytics pings exactly", async () => {
    const before = (await api().get("/api/business/listings").set(as(await demo.business()))).body.listings.find(
      (l: { placeId: string }) => l.placeId === "kaldis-bole",
    ).views;
    await Promise.all(
      Array.from({ length: 20 }, () => api().post("/api/places/kaldis-bole/track").send({ metric: "views" })),
    );
    const after = (await api().get("/api/business/listings").set(as(await demo.business()))).body.listings.find(
      (l: { placeId: string }) => l.placeId === "kaldis-bole",
    ).views;
    expect(after - before).toBe(20);
  });

  it("toggles saved places, including catalog-only ids", async () => {
    const token = await demo.customer();
    const on = await api().post("/api/me/saved/demo-mesob-kitchen/toggle").set(as(token));
    expect(on.body).toMatchObject({ saved: true });
    const off = await api().post("/api/me/saved/demo-mesob-kitchen/toggle").set(as(token));
    expect(off.body.saved).toBe(false);
    expect(off.body.savedPlaceIds).not.toContain("demo-mesob-kitchen");
  });

  it("saves trips with ordered stops, only for their owner", async () => {
    const token = await demo.customer();
    const created = await api()
      .post("/api/trips")
      .set(as(token))
      .send({ title: "Coffee crawl", stopPlaceIds: ["tomoca", "kaldis-bole", "garden-cafe"] });
    expect(created.status).toBe(201);
    expect(created.body.trip.stopPlaceIds).toEqual(["tomoca", "kaldis-bole", "garden-cafe"]);

    const other = await demo.scout();
    expect((await api().delete(`/api/trips/${created.body.trip.id}`).set(as(other))).status).toBe(404);
    const updated = await api()
      .patch(`/api/trips/${created.body.trip.id}`)
      .set(as(token))
      .send({ stopPlaceIds: ["garden-cafe"] });
    expect(updated.body.trip.stopPlaceIds).toEqual(["garden-cafe"]);
  });
});

describe("scouting", () => {
  it("lets only one scout win a race to claim a bounty", async () => {
    const admin = await demo.admin();
    const report = (await api().get("/api/admin/dashboard").set(as(admin))).body.reports.find(
      (r: { type: string }) => r.type === "price",
    );
    await api().post(`/api/admin/reports/${report.id}/bounty`).set(as(admin));
    await api().post(`/api/admin/reports/${report.id}/bounty`).set(as(admin)); // idempotent
    const bounties = (await api().get("/api/scout/bounties")).body.bounties.filter((b: { title: string }) =>
      b.title.includes("Entoto Park: price"),
    );
    expect(bounties).toHaveLength(1);

    const scout = await demo.scout();
    const results = await Promise.all(
      Array.from({ length: 5 }, () => api().post(`/api/scout/bounties/${bounties[0].id}/claim`).set(as(scout))),
    );
    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
  });
});
