/** Reminds people of events they saved, with a notification shortly before the start. */
import { and, eq, gt, isNull, lte, ne, or } from "drizzle-orm";
import { db } from "../db/client";
import { organizations, places, savedPlaces } from "../db/schema";
import { notificationsRepo } from "../repositories";
import { logger } from "./logger";

const INTERVAL_MS = 60_000;
const HOUR = 3600_000;
const LEAD_MS = 3 * HOUR;
/** For people who save an event when the usual reminder has already gone out. */
const LATE_LEAD_MS = HOUR / 2;
/** Reminders don't go out before this hour; they are sent at EVENING the day before instead. */
const MORNING = 8;
const EVENING = 20;
/** The earliest a reminder can be: an event just before 11:00, reminded at 20:00 the day before. */
const LOOK_AHEAD_MS = (24 - EVENING + MORNING) * HOUR + LEAD_MS;
/** Addis Ababa is UTC+3 all year. */
const ADDIS_OFFSET_MS = 3 * HOUR;

/** When people who saved an event starting at `startsAt` are reminded. */
export function reminderDue(startsAt: Date): Date {
  const due = new Date(startsAt.getTime() - LEAD_MS);
  const local = new Date(due.getTime() + ADDIS_OFFSET_MS); // its UTC fields read as Addis time
  if (local.getUTCHours() >= MORNING) return due;
  local.setUTCDate(local.getUTCDate() - 1);
  local.setUTCHours(EVENING, 0, 0, 0);
  return new Date(local.getTime() - ADDIS_OFFSET_MS);
}

function startText(startsAt: Date, now: Date): string {
  const part = (d: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Addis_Ababa", ...options }).format(d);
  const day = (d: Date) => part(d, { year: "numeric", month: "numeric", day: "numeric" });
  const when = day(startsAt) === day(now) ? "today" : "tomorrow";
  return `Starts ${when} at ${part(startsAt, { hour: "2-digit", minute: "2-digit" })}`;
}

/** Creates the reminders that are due, one per person and start time. Returns how many. */
export async function sendEventReminders(now = new Date()): Promise<number> {
  const events = await db()
    .select({ id: places.id, name: places.name, neighborhood: places.neighborhood, startsAt: places.startsAt })
    .from(places)
    .leftJoin(organizations, eq(organizations.id, places.organizationId))
    .where(
      and(
        eq(places.kind, "event"),
        eq(places.status, "active"),
        gt(places.startsAt, now),
        lte(places.startsAt, new Date(now.getTime() + LOOK_AHEAD_MS)),
        isNull(organizations.suspendedAt),
      ),
    );

  let sent = 0;
  for (const { id, name, neighborhood, startsAt } of events) {
    if (!startsAt) continue;
    const due = reminderDue(startsAt);
    if (due > now) continue;
    const lateDue = new Date(startsAt.getTime() - LATE_LEAD_MS);
    // Saved after the usual time: wait for the late reminder, unless it was even later than that.
    const savedBy = now >= lateDue ? lateDue : due;
    sent += await db().transaction(async (tx) => {
      // Marking and notifying together: never twice, even with several API instances.
      const people = await tx
        .update(savedPlaces)
        .set({ remindedFor: startsAt })
        .where(
          and(
            eq(savedPlaces.placeId, id),
            lte(savedPlaces.createdAt, savedBy),
            or(isNull(savedPlaces.remindedFor), ne(savedPlaces.remindedFor, startsAt)),
          ),
        )
        .returning({ userId: savedPlaces.userId });
      const body = `${startText(startsAt, now)} · ${neighborhood}`;
      for (let i = 0; i < people.length; i += 1000) {
        await notificationsRepo.create(
          people.slice(i, i + 1000).map(({ userId }) => ({ userId, title: name, body, link: `/places/${id}` })),
          tx,
        );
      }
      return people.length;
    });
  }
  return sent;
}

let timer: NodeJS.Timeout | null = null;
let current: Promise<unknown> | null = null;

export function startEventReminders(): void {
  timer = setInterval(() => {
    current ??= sendEventReminders()
      .catch((err) => logger.error({ err: (err as Error).message }, "Event reminders failed"))
      .finally(() => {
        current = null;
      });
  }, INTERVAL_MS);
  timer.unref();
}

export async function stopEventReminders(): Promise<void> {
  if (timer) clearInterval(timer);
  timer = null;
  await current;
}
