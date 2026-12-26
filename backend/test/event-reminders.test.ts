import { and, eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "../src/db/client";
import { organizations, notifications, places, savedPlaces } from "../src/db/schema";
import { DEMO } from "../src/db/seed";
import { reminderDue, sendEventReminders } from "../src/lib/event-reminders";
import { api, as, demo } from "./helpers";

const EVENT = "jazz-night";
/** 19:00 in Addis Ababa. */
const START = new Date("2030-05-10T16:00:00Z");
const before = (minutes: number, start = START) => new Date(start.getTime() - minutes * 60_000);

const save = (userId: string, createdAt: Date, placeId = EVENT) =>
  db().insert(savedPlaces).values({ userId, placeId, createdAt });
const inbox = (userId: string) => db().select().from(notifications).where(eq(notifications.userId, userId));

beforeEach(async () => {
  await db().delete(notifications);
  await db().delete(savedPlaces);
  await db().update(places).set({ startsAt: START, status: "active" }).where(eq(places.id, EVENT));
});

describe("event reminders", () => {
  it("are due 3 hours before, or the evening before instead of at night", () => {
    const due = (iso: string) => reminderDue(new Date(iso)).toISOString();
    expect(due("2030-05-10T19:00:00+03:00")).toBe("2030-05-10T13:00:00.000Z"); // 16:00
    expect(due("2030-05-10T11:00:00+03:00")).toBe("2030-05-10T05:00:00.000Z"); // 08:00
    expect(due("2030-05-10T10:59:00+03:00")).toBe("2030-05-09T17:00:00.000Z"); // 20:00 the day before
    expect(due("2030-05-10T06:00:00+03:00")).toBe("2030-05-09T17:00:00.000Z");
    expect(due("2030-05-10T01:00:00+03:00")).toBe("2030-05-09T19:00:00.000Z"); // 22:00
  });

  it("go once to everyone who saved the event, and only when due", async () => {
    await save(DEMO.customer, before(5000));
    await save(DEMO.scout, before(5000));
    await save(DEMO.business, before(5000), "tomoca");
    expect(await sendEventReminders(before(181))).toBe(0);
    expect(await sendEventReminders(before(180))).toBe(2);
    expect(await sendEventReminders(before(179))).toBe(0);
    expect(await inbox(DEMO.customer)).toMatchObject([
      { body: "Starts today at 19:00 · Hilton District", link: `/places/${EVENT}`, pushedAt: null },
    ]);
    expect(await inbox(DEMO.business)).toHaveLength(0);
  });

  it("say tomorrow when sent the evening before", async () => {
    const start = new Date("2030-05-10T06:00:00+03:00");
    await db().update(places).set({ startsAt: start }).where(eq(places.id, EVENT));
    await save(DEMO.customer, before(5000, start));
    expect(await sendEventReminders(new Date("2030-05-09T19:59:00+03:00"))).toBe(0);
    expect(await sendEventReminders(new Date("2030-05-09T20:00:00+03:00"))).toBe(1);
    expect((await inbox(DEMO.customer))[0].body).toContain("Starts tomorrow at 06:00");
  });

  it("wait until 30 minutes before for late saves, and skip even later ones", async () => {
    await save(DEMO.customer, before(60));
    await save(DEMO.scout, before(10));
    expect(await sendEventReminders(before(59))).toBe(0);
    expect(await sendEventReminders(before(30))).toBe(1);
    expect(await sendEventReminders(before(5))).toBe(0);
    expect(await inbox(DEMO.scout)).toHaveLength(0);
  });

  it("go again when the event moves to another time", async () => {
    await save(DEMO.customer, before(5000));
    await sendEventReminders(before(100));
    const moved = new Date(START.getTime() + 7 * 24 * 3600_000);
    await db().update(places).set({ startsAt: moved }).where(eq(places.id, EVENT));
    expect(await sendEventReminders(before(100, moved))).toBe(1);
  });

  it("aren't sent for started, hidden or suspended events, or after unsaving", async () => {
    await save(DEMO.customer, before(5000));
    expect(await sendEventReminders(START)).toBe(0);
    await db().update(places).set({ status: "pending" }).where(eq(places.id, EVENT));
    expect(await sendEventReminders(before(100))).toBe(0);
    await db().update(places).set({ status: "active" }).where(eq(places.id, EVENT));
    await db().update(organizations).set({ suspendedAt: new Date() }).where(eq(organizations.id, DEMO.eventsOrg));
    expect(await sendEventReminders(before(100))).toBe(0);
    await db().update(organizations).set({ suspendedAt: null }).where(eq(organizations.id, DEMO.eventsOrg));
    // Through the API, as the app does.
    await api().post(`/api/me/saved/${EVENT}/toggle`).set(as(await demo.customer()));
    const left = await db().select().from(savedPlaces).where(and(eq(savedPlaces.userId, DEMO.customer), eq(savedPlaces.placeId, EVENT)));
    expect(left).toHaveLength(0);
    expect(await sendEventReminders(before(100))).toBe(0);
  });
});
