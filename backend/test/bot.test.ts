import { eq } from "drizzle-orm";
import type { BotFullInfo, Update } from "grammy/types";
import { beforeAll, describe, expect, it } from "vitest";
import { createBot, reminderTime, sendDueReminders } from "../src/bot/bot";
import { parseBotQuery } from "../src/bot/parse";
import { db } from "../src/db/client";
import { botReminders, places } from "../src/db/schema";
import { seedCatalog } from "../src/db/seed-catalog";

const NEIGHBORHOODS = ["Bole", "Bole Michael", "Kazanchis", "Piazza", "Merkato"];

describe("reading messages", () => {
  it("understands occasion, category, area and budget", () => {
    expect(parseBotQuery("romantic dinner Bole 1500 birr", NEIGHBORHOODS)).toEqual({
      goodFor: "romantic",
      category: "Restaurant",
      neighborhood: "Bole",
      maxBudget: 1500,
    });
    expect(parseBotQuery("coffee to work from in Kazanchis", NEIGHBORHOODS)).toMatchObject({
      goodFor: "working",
      category: "Cafe",
      neighborhood: "Kazanchis",
    });
    expect(parseBotQuery("events under 500", NEIGHBORHOODS)).toMatchObject({ category: "event", maxBudget: 500 });
    expect(parseBotQuery("1,200 etb lunch", NEIGHBORHOODS).maxBudget).toBe(1200);
    expect(parseBotQuery("bar in bole michael", NEIGHBORHOODS).neighborhood).toBe("Bole Michael");
    expect(parseBotQuery("tomoca", NEIGHBORHOODS)).toEqual({ text: "tomoca" });
    expect(parseBotQuery("burger in Bole", NEIGHBORHOODS)).toEqual({
      category: "Restaurant",
      neighborhood: "Bole",
      text: "burger",
    });
    expect(parseBotQuery("pizza dinner", NEIGHBORHOODS)).toEqual({ category: "Restaurant", text: "pizza" });
    expect(parseBotQuery("coffee to work from in Kazanchis", NEIGHBORHOODS).text).toBeUndefined();
    expect(parseBotQuery("ቡና", NEIGHBORHOODS).category).toBe("Cafe");
  });

  it("reminds 3 hours ahead, or 30 minutes when it starts sooner", () => {
    const now = new Date("2027-01-01T10:00:00Z");
    expect(reminderTime(new Date("2027-01-01T20:00:00Z"), now)?.toISOString()).toBe("2027-01-01T17:00:00.000Z");
    expect(reminderTime(new Date("2027-01-01T11:00:00Z"), now)?.toISOString()).toBe("2027-01-01T10:30:00.000Z");
    expect(reminderTime(new Date("2027-01-01T10:10:00Z"), now)).toBeNull();
  });
});

/** A bot whose Telegram calls are recorded instead of sent. */
function testBot() {
  const calls: { method: string; payload: Record<string, unknown> }[] = [];
  const bot = createBot("123:test", {
    appUrl: "https://app.example.com",
    appName: "app",
    botInfo: {
      id: 1,
      is_bot: true,
      first_name: "Test",
      username: "test_places_bot",
      can_join_groups: true,
      can_read_all_group_messages: false,
      supports_inline_queries: true,
      can_connect_to_business: false,
      has_main_web_app: false,
    } as BotFullInfo,
  });
  bot.api.config.use(async (_prev, method, payload) => {
    calls.push({ method, payload: payload as Record<string, unknown> });
    return { ok: true, result: (method === "sendMessage" || method === "sendPhoto" ? { message_id: 1 } : true) as never };
  });
  return { bot, calls };
}

let updateId = 1;
const from = { id: 42, is_bot: false, first_name: "Selam" };
const message = (text: string): Update => ({
  update_id: updateId++,
  message: {
    message_id: updateId,
    date: 0,
    chat: { id: 42, type: "private", first_name: "Selam" },
    from,
    text,
    // Telegram marks commands like this; grammY's command handlers rely on it.
    ...(text.startsWith("/") ? { entities: [{ type: "bot_command", offset: 0, length: text.split(" ")[0].length }] } : {}),
  },
});

const texts = (calls: { method: string; payload: Record<string, unknown> }[]) =>
  calls.map((c) => String(c.payload.text ?? c.payload.caption ?? ""));

describe("the bot", () => {
  beforeAll(async () => {
    await seedCatalog(db());
  });

  it("answers a search with a summary and place cards with buttons", async () => {
    const { bot, calls } = testBot();
    await bot.handleUpdate(message("romantic dinner Bole 1500 birr"));
    const out = texts(calls);
    expect(out[0]).toContain("Romantic · Restaurant · Bole · up to 1,500 ETB");
    expect(out.some((t) => t.includes("Yod Abyssinia"))).toBe(true);
    const card = calls.find((c) => String(c.payload.caption ?? c.payload.text).includes("Yod Abyssinia"))!;
    const buttons = JSON.stringify(card.payload.reply_markup);
    expect(buttons).toContain("https://t.me/test_places_bot/app?startapp=place_yod-abyssinia");
    expect(buttons).toContain("google.com/maps/dir");
  });

  it("says what it left out when nothing matches everything", async () => {
    const { bot, calls } = testBot();
    await bot.handleUpdate(message("romantic museum Piazza"));
    expect(texts(calls)[0]).toContain("left out: romantic");
  });

  it("lists upcoming events and offers reminders", async () => {
    const { bot, calls } = testBot();
    await bot.handleUpdate(message("/events"));
    expect(texts(calls)[0]).toContain("Coming up");
    expect(JSON.stringify(calls.map((c) => c.payload.reply_markup))).toContain("remind:");
  });

  it("opens a place from a /start link", async () => {
    const { bot, calls } = testBot();
    await bot.handleUpdate(message("/start place_tomoca"));
    expect(texts(calls).join()).toContain("Tomoca");
  });

  it("finds the closest places to a shared location", async () => {
    const { bot, calls } = testBot();
    await bot.handleUpdate({
      update_id: updateId++,
      message: {
        message_id: updateId,
        date: 0,
        chat: { id: 42, type: "private", first_name: "Selam" },
        from,
        location: { latitude: 9.0327, longitude: 38.752 },
      },
    });
    expect(texts(calls)[0]).toContain("Closest to you");
    expect(texts(calls)[1]).toMatch(/m away|km away/);
  });

  it("saves a reminder and sends it once when due", async () => {
    const { bot, calls } = testBot();
    const [event] = await db().select().from(places).where(eq(places.id, "nye-gala-2026"));
    // Make sure it's in the future whatever day the test runs.
    await db()
      .update(places)
      .set({ startsAt: new Date(Date.now() + 2 * 86400_000), endsAt: new Date(Date.now() + 2 * 86400_000 + 6 * 3600_000) })
      .where(eq(places.id, event.id));

    await bot.handleUpdate({
      update_id: updateId++,
      callback_query: { id: "cb1", chat_instance: "x", from, data: "remind:nye-gala-2026" },
    });
    expect(String(calls.find((c) => c.method === "answerCallbackQuery")?.payload.text)).toContain("I'll message you 3 hours before");
    const [saved] = await db().select().from(botReminders).where(eq(botReminders.placeId, "nye-gala-2026"));
    expect(saved.telegramUserId).toBe("42");

    expect(await sendDueReminders(bot, {}, new Date())).toBe(0);
    const due = new Date(saved.remindAt.getTime() + 1000);
    expect(await sendDueReminders(bot, {}, due)).toBe(1);
    expect(calls.some((c) => c.method === "sendMessage" && c.payload.chat_id === "42")).toBe(true);
    expect(await sendDueReminders(bot, {}, due)).toBe(0);
  });

  it("answers inline queries for sharing into group chats", async () => {
    const { bot, calls } = testBot();
    await bot.handleUpdate({
      update_id: updateId++,
      inline_query: { id: "iq1", from, query: "place:tomoca", offset: "" },
    });
    const answer = calls.find((c) => c.method === "answerInlineQuery")!;
    const results = answer.payload.results as { id: string }[];
    expect(results.map((r) => r.id)).toEqual(["tomoca"]);
  });
});
