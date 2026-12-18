import { describe, expect, it } from "vitest";
import { api, as, demo } from "./helpers";

describe("visitor info and verification", () => {
  it("lets an owner set good-for, parking and wifi, and filters by good-for", async () => {
    const owner = await demo.business();
    const res = await api()
      .patch("/api/places/kaldis-bole")
      .set(as(owner))
      .send({ goodFor: ["working", "couples", "working"], parking: "street", wifi: "fast" });
    expect(res.status).toBe(200);
    expect(res.body.place.goodFor).toEqual(["working", "couples"]);
    expect(res.body.place.wifi).toBe("fast");

    const working = (await api().get("/api/places").query({ goodFor: "working" })).body.places;
    expect(working.map((p: { id: string }) => p.id)).toContain("kaldis-bole");
    expect(working.every((p: { goodFor: string[] }) => p.goodFor.includes("working"))).toBe(true);
  });

  it("rejects unknown values", async () => {
    const owner = await demo.business();
    expect((await api().patch("/api/places/kaldis-bole").set(as(owner)).send({ wifi: "great" })).status).toBe(400);
    expect((await api().patch("/api/places/kaldis-bole").set(as(owner)).send({ goodFor: ["dancing"] })).status).toBe(400);
    expect((await api().get("/api/places").query({ goodFor: "dancing" })).status).toBe(400);
  });

  it("records verification by admins and scouts only, and resets it when the phone changes", async () => {
    const owner = await demo.business();
    await api().patch("/api/places/kaldis-bole").set(as(owner)).send({ phone: "+251 11 555 0100" });

    expect((await api().post("/api/places/kaldis-bole/verify").set(as(owner)).send({})).status).toBe(403);

    const verified = await api()
      .post("/api/places/kaldis-bole/verify")
      .set(as(await demo.scout()))
      .send({ phoneConfirmed: true });
    expect(verified.status).toBe(200);
    expect(verified.body.place.lastVerifiedAt).toBeTruthy();
    expect(verified.body.place.phoneVerifiedAt).toBeTruthy();

    const changed = await api().patch("/api/places/kaldis-bole").set(as(owner)).send({ phone: "+251 11 555 0199" });
    expect(changed.body.place.phoneVerifiedAt).toBeUndefined();
    expect(changed.body.place.lastVerifiedAt).toBeTruthy();
  });

  it("refuses to confirm a phone a listing doesn't have", async () => {
    const res = await api()
      .post("/api/places/garden-cafe/verify")
      .set(as(await demo.admin()))
      .send({ phoneConfirmed: true });
    expect(res.status).toBe(400);
  });
});
