import { describe, expect, it } from "vitest";
import { api, as, demo } from "./helpers";

const settings = { adults: 3, children: 1, nights: 2, transportMode: "minibus" };

describe("trips", () => {
  it("needs a signed-in user", async () => {
    expect((await api().get("/api/trips")).status).toBe(401);
    expect((await api().post("/api/trips").send({ title: "Nope" })).status).toBe(401);
  });

  it("creates a trip with its budget, group settings and ordered stops", async () => {
    const token = await demo.customer();
    const created = await api()
      .post("/api/trips")
      .set(as(token))
      .send({
        title: "Coffee day",
        stopPlaceIds: ["tomoca", "kaldis-bole", "garden-cafe"],
        templateId: "brunch-crawl",
        budget: 3000,
        costSettings: settings,
      });
    expect(created.status).toBe(201);
    expect(created.body.trip).toMatchObject({
      title: "Coffee day",
      stopPlaceIds: ["tomoca", "kaldis-bole", "garden-cafe"],
      templateId: "brunch-crawl",
      budget: 3000,
      costSettings: settings,
    });

    // Read back from the database, not just the create response.
    const listed = (await api().get("/api/trips").set(as(token))).body.trips;
    expect(listed.find((t: { id: string }) => t.id === created.body.trip.id)).toMatchObject({
      budget: 3000,
      costSettings: settings,
      stopPlaceIds: ["tomoca", "kaldis-bole", "garden-cafe"],
    });
  });

  it("keeps the budget and settings when only the stops change", async () => {
    const token = await demo.customer();
    const { trip } = (
      await api()
        .post("/api/trips")
        .set(as(token))
        .send({ title: "Day out", stopPlaceIds: ["tomoca"], budget: 1500, costSettings: settings })
    ).body;

    const updated = await api()
      .patch(`/api/trips/${trip.id}`)
      .set(as(token))
      .send({ stopPlaceIds: ["kaldis-bole", "tomoca"] });
    expect(updated.status).toBe(200);
    expect(updated.body.trip).toMatchObject({
      title: "Day out",
      stopPlaceIds: ["kaldis-bole", "tomoca"],
      budget: 1500,
      costSettings: settings,
    });
    expect(Date.parse(updated.body.trip.updatedAt)).toBeGreaterThanOrEqual(
      Date.parse(trip.updatedAt),
    );
  });

  it("updates and clears the budget and settings", async () => {
    const token = await demo.customer();
    const { trip } = (
      await api()
        .post("/api/trips")
        .set(as(token))
        .send({ title: "Budget test", budget: 1000, costSettings: settings })
    ).body;

    const raised = await api().patch(`/api/trips/${trip.id}`).set(as(token)).send({ budget: 2500 });
    expect(raised.body.trip).toMatchObject({ budget: 2500, costSettings: settings });

    const cleared = await api()
      .patch(`/api/trips/${trip.id}`)
      .set(as(token))
      .send({ budget: null, costSettings: null });
    expect(cleared.status).toBe(200);
    expect(cleared.body.trip.budget).toBeUndefined();
    expect(cleared.body.trip.costSettings).toBeUndefined();
  });

  it("rejects bad input", async () => {
    const token = await demo.customer();
    const post = (body: object) => api().post("/api/trips").set(as(token)).send(body);
    expect((await post({ title: "x" })).status).toBe(400);
    expect((await post({ title: "Fine", budget: 10.5 })).status).toBe(400);
    expect((await post({ title: "Fine", budget: -1 })).status).toBe(400);
    expect((await post({ title: "Fine", stopPlaceIds: Array(51).fill("tomoca") })).status).toBe(400);
    expect((await post({ title: "Fine", costSettings: { note: "x".repeat(5000) } })).status).toBe(400);
  });

  it("keeps trips private to their owner", async () => {
    const owner = await demo.customer();
    const other = await demo.scout();
    const { trip } = (
      await api().post("/api/trips").set(as(owner)).send({ title: "Mine", stopPlaceIds: ["tomoca"] })
    ).body;

    expect((await api().get(`/api/trips/${trip.id}`).set(as(other))).status).toBe(404);
    expect(
      (await api().patch(`/api/trips/${trip.id}`).set(as(other)).send({ title: "Stolen" })).status,
    ).toBe(404);
    expect((await api().delete(`/api/trips/${trip.id}`).set(as(other))).status).toBe(404);
    const others = (await api().get("/api/trips").set(as(other))).body.trips;
    expect(others.some((t: { id: string }) => t.id === trip.id)).toBe(false);

    expect((await api().get(`/api/trips/${trip.id}`).set(as(owner))).body.trip.title).toBe("Mine");
  });

  it("deletes a trip and its stops", async () => {
    const token = await demo.customer();
    const { trip } = (
      await api().post("/api/trips").set(as(token)).send({ title: "Short-lived", stopPlaceIds: ["tomoca"] })
    ).body;
    expect((await api().delete(`/api/trips/${trip.id}`).set(as(token))).status).toBe(200);
    expect((await api().get(`/api/trips/${trip.id}`).set(as(token))).status).toBe(404);
    expect((await api().get("/api/trips/not-a-uuid").set(as(token))).status).toBe(404);
  });
});
