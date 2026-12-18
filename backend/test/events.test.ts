import { describe, expect, it } from "vitest";
import { currentWaveId, priceSummary } from "../src/lib/tickets";
import { api, as, demo } from "./helpers";

const day = 86_400_000;
const inDays = (n: number) => new Date(Date.now() + n * day).toISOString();

async function createEvent(token: string, extra: Record<string, unknown> = {}) {
  const res = await api()
    .post("/api/places")
    .set(as(token))
    .send({
      name: `Jazz Night ${Date.now()}`,
      neighborhood: "Bole",
      category: "Live music",
      kind: "event",
      startsAt: inDays(10),
      endsAt: inDays(10.2),
      venueName: "Fendika Cultural Center",
      city: "Addis Ababa",
      country: "Ethiopia",
      tags: ["jazz", "live"],
      capacity: 300,
      ...extra,
    });
  expect(res.status).toBe(201);
  return res.body.place as { id: string; eventDate: string; eventPrice?: string };
}

describe("ticket waves (unit)", () => {
  const w = (id: string, trigger: "default" | "date" | "sell_out", extra: Partial<{ startsAt: string; quantity: number; sold: number }> = {}) => ({
    id,
    trigger,
    quantity: 10,
    sold: 0,
    ...extra,
  });

  it("starts on wave 1 and moves on by date or sell-out", () => {
    expect(currentWaveId([w("a", "default"), w("b", "date", { startsAt: inDays(1) })])).toBe("a");
    expect(currentWaveId([w("a", "default"), w("b", "date", { startsAt: inDays(-1) })])).toBe("b");
    expect(currentWaveId([w("a", "default", { sold: 10 }), w("b", "sell_out")])).toBe("b");
    expect(currentWaveId([w("a", "default", { sold: 9 }), w("b", "sell_out")])).toBe("a");
  });

  it("reports sold out when the live wave has none left", () => {
    expect(currentWaveId([w("a", "default", { sold: 10 })])).toBeNull();
    // Sold out, but the next (dated) wave hasn't started yet.
    expect(currentWaveId([w("a", "default", { sold: 10 }), w("b", "date", { startsAt: inDays(2) })])).toBeNull();
  });

  it("summarises prices", () => {
    expect(priceSummary([{ price: 750, currency: "ETB" }])).toBe("750 ETB");
    expect(priceSummary([{ price: 1500, currency: "ETB" }, { price: 750, currency: "ETB" }])).toBe("From 750 ETB");
    expect(priceSummary([{ price: 0, currency: "ETB" }])).toBe("Free");
  });
});

describe("events", () => {
  it("stores event details and labels the date in Addis time", async () => {
    const organizer = await demo.organizer();
    const event = await createEvent(organizer, { startsAt: "2027-01-02T14:00:00Z", endsAt: "2027-01-02T18:00:00Z" });
    expect(event.eventDate).toBe("Sat 2 Jan · 17:00");
    const res = await api().get(`/api/places/${event.id}`);
    expect(res.body.place).toMatchObject({ venueName: "Fendika Cultural Center", capacity: 300, tags: ["jazz", "live"], ticketTypes: [] });
  });

  it("validates dates and age ranges", async () => {
    const organizer = await demo.organizer();
    const base = { name: "Bad dates", neighborhood: "Bole", category: "Event", kind: "event" };
    expect((await api().post("/api/places").set(as(organizer)).send({ ...base, startsAt: inDays(2), endsAt: inDays(1) })).status).toBe(400);
    expect((await api().post("/api/places").set(as(organizer)).send({ ...base, startsAt: inDays(2), minAge: 21, maxAge: 18 })).status).toBe(400);
    expect((await api().post("/api/places").set(as(organizer)).send(base)).status).toBe(400); // no date
  });

  it("keeps unlisted events out of discovery but open by link", async () => {
    const organizer = await demo.organizer();
    const event = await createEvent(organizer, { visibility: "unlisted" });
    const list = (await api().get("/api/places").query({ kind: "event", limit: 500 })).body.places;
    expect(list.some((p: { id: string }) => p.id === event.id)).toBe(false);
    expect((await api().get(`/api/places/${event.id}`)).status).toBe(200);
  });
});

describe("tickets", () => {
  const regular = (price = 750) => ({
    name: "Regular",
    description: "General entry",
    waves: [
      { name: "Early bird", price: price - 250, quantity: 50, maxPerOrder: 5, trigger: "default" },
      { name: "Regular", price, quantity: 200, trigger: "sell_out" },
      { name: "At the door", price: price + 250, quantity: 50, trigger: "date", startsAt: inDays(9) },
    ],
  });

  it("saves ticket types with waves and shows the live wave", async () => {
    const organizer = await demo.organizer();
    const event = await createEvent(organizer);
    const res = await api()
      .put(`/api/places/${event.id}/tickets`)
      .set(as(organizer))
      .send({ ticketTypes: [regular(), { name: "VIP", waves: [{ name: "VIP", price: 2500, quantity: 20, trigger: "default" }] }] });
    expect(res.status).toBe(200);
    const [reg, vip] = res.body.ticketTypes;
    expect(reg.waves.map((w: { name: string }) => w.name)).toEqual(["Early bird", "Regular", "At the door"]);
    expect(reg.currentWaveId).toBe(reg.waves[0].id);
    expect(vip.currentWaveId).toBe(vip.waves[0].id);

    // The event's one-line price follows the live waves.
    expect((await api().get(`/api/places/${event.id}`)).body.place.eventPrice).toBe("From 500 ETB");
  });

  it("updates in place by id, reorders and removes", async () => {
    const organizer = await demo.organizer();
    const event = await createEvent(organizer);
    const first = (await api().put(`/api/places/${event.id}/tickets`).set(as(organizer)).send({ ticketTypes: [regular()] })).body.ticketTypes[0];
    const [early, reg] = first.waves;
    const res = await api()
      .put(`/api/places/${event.id}/tickets`)
      .set(as(organizer))
      .send({
        ticketTypes: [
          {
            id: first.id,
            name: "General",
            waves: [
              { ...early, price: 400 },
              { ...reg, trigger: "sell_out" },
            ],
          },
        ],
      });
    expect(res.status).toBe(200);
    const updated = res.body.ticketTypes[0];
    expect(updated.id).toBe(first.id);
    expect(updated.name).toBe("General");
    expect(updated.waves.map((w: { id: string }) => w.id)).toEqual([early.id, reg.id]);
    expect(updated.waves[0].price).toBe(400);

    // Clearing every ticket type is allowed.
    expect((await api().put(`/api/places/${event.id}/tickets`).set(as(organizer)).send({ ticketTypes: [] })).body.ticketTypes).toEqual([]);
  });

  it("enforces the wave rules", async () => {
    const organizer = await demo.organizer();
    const event = await createEvent(organizer);
    const put = (ticketTypes: unknown) => api().put(`/api/places/${event.id}/tickets`).set(as(organizer)).send({ ticketTypes });
    const wave = { name: "W", price: 100, quantity: 10 };
    expect((await put([regular(), regular(900)])).status).toBe(400); // duplicate names
    expect((await put([{ name: "A", waves: [{ ...wave, trigger: "sell_out" }] }])).status).toBe(400); // wave 1 must be default
    expect((await put([{ name: "A", waves: [{ ...wave, trigger: "default" }, { ...wave, trigger: "date" }] }])).status).toBe(400); // no date
    expect(
      (await put([{ name: "A", waves: [{ ...wave, trigger: "default" }, { ...wave, trigger: "date", startsAt: inDays(5) }, { ...wave, trigger: "date", startsAt: inDays(3) }] }])).status,
    ).toBe(400); // dates out of order
  });

  it("is limited to people who manage the event, and to events", async () => {
    const event = await createEvent(await demo.organizer());
    expect((await api().put(`/api/places/${event.id}/tickets`).set(as(await demo.business())).send({ ticketTypes: [] })).status).toBe(404);
    expect((await api().put(`/api/places/${event.id}/tickets`).set(as(await demo.admin())).send({ ticketTypes: [] })).status).toBe(200);
    expect((await api().put("/api/places/tomoca/tickets").set(as(await demo.admin())).send({ ticketTypes: [] })).status).toBe(400);
  });
});

describe("uploads", () => {
  const png = Buffer.from(
    "89504e470d0a1a0a0000000d4948445200000001000000010806000000" + "1f15c4890000000d49444154789c6300010000000500010d0a2db40000000049454e44ae426082",
    "hex",
  );

  it("stores an image and serves it back", async () => {
    const res = await api().post("/api/uploads").set(as(await demo.organizer())).set("Content-Type", "image/png").send(png);
    expect(res.status).toBe(201);
    expect(res.body.path).toMatch(/^\/uploads\/\d{4}\/\d{2}\/[\w-]+\.png$/);
    const file = await api().get(res.body.path);
    expect(file.status).toBe(200);
    expect(file.headers["cross-origin-resource-policy"]).toBe("cross-origin");
  });

  it("rejects files that aren't images, and travelers", async () => {
    const organizer = await demo.organizer();
    const fake = await api().post("/api/uploads").set(as(organizer)).set("Content-Type", "image/png").send(Buffer.from("not an image"));
    expect(fake.status).toBe(400);
    const customer = await api().post("/api/uploads").set(as(await demo.customer())).set("Content-Type", "image/png").send(png);
    expect(customer.status).toBe(403);
  });
});
