import { beforeAll, describe, expect, it } from "vitest";
import { api, as, demo, login } from "./helpers";

const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();

let organizer: string;
let orgId: string;
let eventId: string;
let regularId: string;
let vipId: string;

async function sell(token: string, body: Record<string, unknown>) {
  return api()
    .post("/api/sales/orders")
    .set(as(token))
    .send({ placeId: eventId, buyerName: "Selam T.", buyerPhone: "+251911000000", paymentMethod: "cash", ...body });
}

beforeAll(async () => {
  organizer = await demo.organizer();
  const orgs = await api().get("/api/me/organizations").set(as(organizer));
  orgId = orgs.body.organizations[0].organizationId;

  const created = await api()
    .post("/api/places")
    .set(as(organizer))
    .send({
      name: `Box office test ${Date.now()}`,
      neighborhood: "Bole",
      category: "Live music",
      kind: "event",
      startsAt: inDays(5),
      capacity: 6,
    });
  expect(created.status).toBe(201);
  eventId = created.body.place.id;

  const tickets = await api()
    .put(`/api/places/${eventId}/tickets`)
    .set(as(organizer))
    .send({
      ticketTypes: [
        {
          name: "Regular",
          waves: [
            { name: "Early", price: 300, quantity: 2, trigger: "default" },
            { name: "Regular", price: 500, quantity: 10, trigger: "sell_out" },
          ],
        },
        { name: "VIP", waves: [{ name: "VIP", price: 1500, quantity: 2, maxPerOrder: 1, trigger: "default" }] },
      ],
    });
  expect(tickets.status).toBe(200);
  regularId = tickets.body.ticketTypes[0].id;
  vipId = tickets.body.ticketTypes[1].id;
});

describe("box office", () => {
  let orderId: string;
  let codes: string[];

  it("sells across waves and issues one code per ticket", async () => {
    const res = await sell(organizer, { items: [{ ticketTypeId: regularId, quantity: 3 }] });
    expect(res.status).toBe(201);
    const order = res.body.order;
    expect(order.number).toMatch(/^FA-[2-9A-Z]{7}$/);
    expect(order.total).toBe(300 + 300 + 500);
    expect(order.tickets.map((t: { waveName: string }) => t.waveName)).toEqual(["Early", "Early", "Regular"]);
    expect(new Set(order.tickets.map((t: { code: string }) => t.code)).size).toBe(3);
    orderId = order.id;
    codes = order.tickets.map((t: { code: string }) => t.code);

    const ticketSetup = await api().get(`/api/places/${eventId}/tickets`);
    expect(ticketSetup.body.ticketTypes[0].waves.map((w: { sold: number }) => w.sold)).toEqual([2, 1]);
  });

  it("enforces max per order and capacity", async () => {
    expect((await sell(organizer, { items: [{ ticketTypeId: vipId, quantity: 2 }] })).status).toBe(400);
    // 3 sold, capacity 6.
    const over = await sell(organizer, { items: [{ ticketTypeId: regularId, quantity: 4 }] });
    expect(over.status).toBe(409);
    expect(over.body.message).toMatch(/3 places left/);
  });

  it("admits a ticket once at the door, by code or ticket link", async () => {
    const first = await api().post("/api/sales/check-in").set(as(organizer)).send({ code: codes[0], placeId: eventId });
    expect(first.body.result).toBe("admitted");
    const again = await api()
      .post("/api/sales/check-in")
      .set(as(organizer))
      .send({ code: `https://example.com/t/${codes[0]}` });
    expect(again.body.result).toBe("already_used");
    const wrong = await api().post("/api/sales/check-in").set(as(organizer)).send({ code: codes[1], placeId: "jazz-night" });
    expect(wrong.body.result).toBe("wrong_event");
    expect((await api().post("/api/sales/check-in").set(as(organizer)).send({ code: "NOPE2345NOPE" })).status).toBe(404);
  });

  it("shows a public ticket page without buyer contact details", async () => {
    const res = await api().get(`/api/tickets/${codes[1]}`);
    expect(res.status).toBe(200);
    expect(res.body.ticket.holder).toBe("Selam T.");
    expect(JSON.stringify(res.body)).not.toContain("+251911000000");
  });

  it("refuses a refund once a ticket was used, and refunds otherwise", async () => {
    expect((await api().post(`/api/sales/orders/${orderId}/refund`).set(as(organizer))).status).toBe(409);

    const vip = await sell(organizer, { items: [{ ticketTypeId: vipId, quantity: 1 }], paymentMethod: "telebirr" });
    expect(vip.status).toBe(201);
    const refunded = await api().post(`/api/sales/orders/${vip.body.order.id}/refund`).set(as(organizer));
    expect(refunded.body.order.status).toBe("refunded");
    const scan = await api().post("/api/sales/check-in").set(as(organizer)).send({ code: vip.body.order.tickets[0].code });
    expect(scan.body.result).toBe("void");
    const setup = await api().get(`/api/places/${eventId}/tickets`);
    expect(setup.body.ticketTypes[1].waves[0].sold).toBe(0);
  });

  it("reports sales for the event and the organization", async () => {
    const summary = await api().get(`/api/sales/events/${eventId}/summary`).set(as(organizer));
    expect(summary.body.summary.sold).toBe(3);
    expect(summary.body.summary.checkedIn).toBe(1);
    expect(summary.body.summary.revenue).toBe(1100);
    expect(summary.body.summary.refundedOrders).toBe(1);

    const overview = await api().get("/api/sales/overview").set(as(organizer));
    expect(overview.body.overview.revenue).toBeGreaterThanOrEqual(1100);
    const customers = await api().get("/api/sales/customers?q=selam").set(as(organizer));
    expect(customers.body.customers[0]).toMatchObject({ name: "Selam T.", phone: "+251911000000" });
    const orders = await api().get(`/api/sales/orders?placeId=${eventId}&status=refunded`).set(as(organizer));
    expect(orders.body.items).toHaveLength(1);
  });

  it("won't delete an event that has sales", async () => {
    const admin = await demo.admin();
    expect((await api().delete(`/api/admin/places/${eventId}`).set(as(admin))).status).toBe(409);
  });
});

describe("cashiers", () => {
  let cashier: string;

  beforeAll(async () => {
    const res = await api()
      .post(`/api/organizations/${orgId}/cashiers`)
      .set(as(organizer))
      .send({ name: "Door Cashier", email: `cashier-${Date.now()}@example.com`, password: "cashier123" });
    expect(res.status).toBe(201);
    expect(res.body.created).toBe(true);
    const email = res.body.members.find((m: { role: string }) => m.role === "cashier").email;
    cashier = await login(email, "cashier123");
  });

  it("can sell and scan, but not give away, refund, or see reports", async () => {
    const sale = await sell(cashier, { buyerName: "Abel", items: [{ ticketTypeId: regularId, quantity: 1 }] });
    expect(sale.status).toBe(201);
    const scan = await api().post("/api/sales/check-in").set(as(cashier)).send({ code: sale.body.order.tickets[0].code });
    expect(scan.body.result).toBe("admitted");

    expect((await sell(cashier, { paymentMethod: "complimentary", items: [{ ticketTypeId: regularId, quantity: 1 }] })).status).toBe(403);
    expect((await api().post(`/api/sales/orders/${sale.body.order.id}/refund`).set(as(cashier))).status).toBe(403);
    expect((await api().get("/api/sales/overview").set(as(cashier))).status).toBe(403);
    // Can't edit the event either.
    expect((await api().patch(`/api/places/${eventId}`).set(as(cashier)).send({ name: "Hijacked" })).status).toBe(403);
  });

  it("sees only their own orders, and shows up in the takings", async () => {
    const mine = await api().get("/api/sales/orders").set(as(cashier));
    expect(mine.body.items.every((o: { buyerName: string }) => o.buyerName === "Abel")).toBe(true);
    const sellers = await api().get(`/api/sales/sellers?placeId=${eventId}`).set(as(organizer));
    expect(sellers.body.sellers.find((s: { name: string }) => s.name === "Door Cashier")).toMatchObject({ cash: 500, orders: 1 });
  });

  it("lets managers send free invitations", async () => {
    const invite = await sell(organizer, {
      buyerName: "Guest of honour",
      paymentMethod: "complimentary",
      channel: "manual",
      items: [{ ticketTypeId: vipId, quantity: 1 }],
    });
    expect(invite.status).toBe(201);
    expect(invite.body.order.total).toBe(0);
    expect(invite.body.order.tickets[0].price).toBe(0);
  });

  it("keeps outsiders out", async () => {
    const customer = await demo.customer();
    expect((await sell(customer, { items: [{ ticketTypeId: regularId, quantity: 1 }] })).status).toBe(404);
    expect((await api().get(`/api/sales/events/${eventId}/summary`).set(as(customer))).status).toBe(404);
  });
});
