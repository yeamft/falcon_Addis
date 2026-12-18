import { and, eq, isNull, lte } from "drizzle-orm";
import { Bot, GrammyError, type Context } from "grammy";
import type { BotFullInfo, InlineQueryResult } from "grammy/types";
import { db } from "../db/client";
import { botReminders, places } from "../db/schema";
import { logger } from "../lib/logger";
import { placeButtons, placeCaption, photoUrl, querySummary, escapeHtml, type LinkConfig } from "./format";
import { parseBotQuery } from "./parse";
import {
  findPlace,
  knownNeighborhoods,
  nearbyPlaces,
  searchPlaces,
  upcomingEvents,
  type BotPlace,
} from "./search";

export interface BotConfig extends LinkConfig {
  /** Public base URL of the API, for photos uploaded to it. */
  publicApiUrl?: string;
  /** Test hook: skip the getMe call. */
  botInfo?: BotFullInfo;
}

const KEYBOARD = {
  keyboard: [
    [{ text: "🔥 Tonight" }, { text: "📍 Near me", request_location: true }],
    [{ text: "☕ Coffee" }, { text: "🍽 Dinner" }, { text: "💑 Date night" }],
  ],
  resize_keyboard: true,
  is_persistent: true,
};

const SHORTCUTS: Record<string, string> = {
  "☕ Coffee": "coffee",
  "🍽 Dinner": "dinner",
  "💑 Date night": "romantic dinner",
};

const HELP = [
  "Tell me what you're looking for, the way you'd ask a friend:",
  "",
  "• <i>romantic dinner Bole 1500 birr</i>",
  "• <i>coffee to work from in Kazanchis</i>",
  "• <i>family park</i>",
  "• <i>events this weekend under 500</i>",
  "",
  "Or tap 🔥 Tonight, or 📍 Near me to share your location.",
  "In any chat, type my @username and a search to share a place there.",
].join("\n");

/** Sends one place as a photo card (or text when it has no usable photo). */
async function sendCard(ctx: Context, p: BotPlace, cfg: BotConfig, extra?: { km?: number }) {
  const caption = placeCaption(p, extra);
  const reply_markup = { inline_keyboard: placeButtons(p, cfg) };
  const photo = photoUrl(p, cfg.publicApiUrl ?? "");
  if (photo && caption.length <= 1024) {
    try {
      await ctx.replyWithPhoto(photo, { caption, parse_mode: "HTML", reply_markup });
      return;
    } catch (err) {
      // Telegram couldn't fetch the image; the text card still helps.
      logger.warn({ err: (err as Error).message, placeId: p.id }, "Bot photo failed, sending text");
    }
  }
  await ctx.reply(caption, { parse_mode: "HTML", reply_markup, link_preview_options: { is_disabled: true } });
}

async function sendCards(ctx: Context, list: (BotPlace & { km?: number })[], cfg: BotConfig) {
  for (const p of list) await sendCard(ctx, p, cfg, { km: p.km });
}

/** "place_tomoca" / "event_x" from /start links → the listing. */
async function startTarget(payload: string): Promise<BotPlace | null> {
  const m = /^(place|event)_([A-Za-z0-9_-]{1,60})$/.exec(payload);
  return m ? findPlace(m[2]) : null;
}

/** When to remind: 3 hours before, or 30 minutes before if it starts sooner than that. */
export function reminderTime(startsAt: Date, now = new Date()): Date | null {
  const threeHours = new Date(startsAt.getTime() - 3 * 3600_000);
  if (threeHours > now) return threeHours;
  const halfHour = new Date(startsAt.getTime() - 30 * 60_000);
  return halfHour > now ? halfHour : null;
}

export function createBot(token: string, cfg: BotConfig = {}) {
  const bot = new Bot(token, cfg.botInfo ? { botInfo: cfg.botInfo } : undefined);
  const links = (): BotConfig => ({ ...cfg, botUsername: cfg.botUsername ?? bot.botInfo?.username });

  bot.command("start", async (ctx) => {
    const target = ctx.match ? await startTarget(ctx.match.trim()) : null;
    if (target) {
      await sendCard(ctx, target, links());
      return;
    }
    await ctx.reply(
      `Selam ${escapeHtml(ctx.from?.first_name ?? "")} 👋 I find places in Addis Ababa and tell you what they cost.\n\n${HELP}`,
      { parse_mode: "HTML", reply_markup: KEYBOARD },
    );
  });

  bot.command("help", (ctx) => ctx.reply(HELP, { parse_mode: "HTML", reply_markup: KEYBOARD }));

  const tonight = async (ctx: Context) => {
    const list = await upcomingEvents({ withinHours: 30 }, 5);
    if (!list.length) {
      const later = await upcomingEvents({}, 3);
      await ctx.reply(later.length ? "Nothing listed for tonight. Coming up next:" : "No upcoming events listed yet.");
      await sendCards(ctx, later, links());
      return;
    }
    await ctx.reply(`🔥 ${list.length === 1 ? "1 event" : `${list.length} events`} tonight and tomorrow:`);
    await sendCards(ctx, list, links());
  };
  bot.command("tonight", tonight);
  bot.hears("🔥 Tonight", tonight);

  bot.command("events", async (ctx) => {
    const list = await upcomingEvents({}, 5);
    await ctx.reply(list.length ? "📅 Coming up:" : "No upcoming events listed yet.");
    await sendCards(ctx, list, links());
  });

  bot.on("message:location", async (ctx) => {
    const { latitude, longitude } = ctx.message.location;
    const list = await nearbyPlaces(latitude, longitude, 3);
    await ctx.reply(list.length ? "📍 Closest to you:" : "I don't have places near there yet.");
    await sendCards(ctx, list, links());
  });

  bot.callbackQuery(/^remind:(.+)$/, async (ctx) => {
    const event = await findPlace(ctx.match[1]);
    const when = event?.startsAt ? reminderTime(new Date(event.startsAt)) : null;
    if (!event || !when) {
      await ctx.answerCallbackQuery({ text: "This event has started or ended.", show_alert: true });
      return;
    }
    await db()
      .insert(botReminders)
      .values({ telegramUserId: String(ctx.from.id), placeId: event.id, remindAt: when })
      .onConflictDoUpdate({
        target: [botReminders.telegramUserId, botReminders.placeId],
        set: { remindAt: when, sentAt: null },
      });
    const hours = Math.round((new Date(event.startsAt!).getTime() - when.getTime()) / 60_000);
    await ctx.answerCallbackQuery({
      text: `I'll message you ${hours >= 60 ? `${hours / 60} hours` : `${hours} minutes`} before ${event.name} starts.`,
    });
  });

  // Group chats and sharing: "@bot coffee bole", or Share on a card ("place:<id>").
  bot.on("inline_query", async (ctx) => {
    const text = ctx.inlineQuery.query.trim();
    const exact = /^place:([A-Za-z0-9_-]{1,60})$/.exec(text);
    let list: BotPlace[];
    if (exact) {
      const one = await findPlace(exact[1]);
      list = one ? [one] : [];
    } else if (text.length >= 2) {
      list = (await searchPlaces(parseBotQuery(text, await knownNeighborhoods()), 10)).places;
    } else {
      list = await upcomingEvents({}, 10);
    }
    const results: InlineQueryResult[] = list.map((p) => {
      const caption = placeCaption(p);
      const photo = photoUrl(p, cfg.publicApiUrl ?? "");
      const reply_markup = { inline_keyboard: placeButtons(p, links(), { share: false }) };
      const description = [p.category, p.neighborhood].join(" · ");
      return photo
        ? { type: "photo", id: p.id.slice(0, 64), photo_url: photo, thumbnail_url: photo, title: p.name, description, caption, parse_mode: "HTML", reply_markup }
        : {
            type: "article",
            id: p.id.slice(0, 64),
            title: p.name,
            description,
            input_message_content: { message_text: caption, parse_mode: "HTML", link_preview_options: { is_disabled: true } },
            reply_markup,
          };
    });
    await ctx.answerInlineQuery(results, { cache_time: 60, is_personal: false });
  });

  // Anything else typed: a search.
  bot.on("message:text", async (ctx) => {
    const raw = SHORTCUTS[ctx.message.text] ?? ctx.message.text;
    if (raw.startsWith("/")) {
      await ctx.reply(HELP, { parse_mode: "HTML" });
      return;
    }
    const q = parseBotQuery(raw, await knownNeighborhoods());
    const { places: found, relaxed } = await searchPlaces(q, 3);
    if (!found.length) {
      await ctx.reply(`I couldn't find anything for that yet. ${HELP}`, { parse_mode: "HTML" });
      return;
    }
    const summary = querySummary(q);
    const note = relaxed.length ? `\nNothing matched everything, so I left out: ${relaxed.map(escapeHtml).join(", ")}.` : "";
    await ctx.reply(`${summary ? `🔎 ${summary}` : "🔎 Here's what I found"}${note}`, { parse_mode: "HTML" });
    await sendCards(ctx, found, links());
  });

  bot.catch((err) => {
    logger.error({ err: err.error instanceof Error ? err.error.message : err.error, update: err.ctx.update.update_id }, "Bot update failed");
  });

  return bot;
}

/**
 * Sends reminders that are due, once each. A reminder that can't be delivered (the person
 * blocked the bot) is marked sent too, so it isn't retried forever.
 */
export async function sendDueReminders(bot: Bot, cfg: BotConfig, now = new Date()): Promise<number> {
  const due = await db()
    .select({ reminder: botReminders, place: places })
    .from(botReminders)
    .innerJoin(places, eq(places.id, botReminders.placeId))
    .where(and(isNull(botReminders.sentAt), lte(botReminders.remindAt, now)))
    .limit(100);
  let sent = 0;
  for (const { reminder, place } of due) {
    const p = await findPlace(place.id);
    if (p?.startsAt && new Date(p.startsAt) > new Date(now.getTime() - 3600_000)) {
      try {
        await bot.api.sendMessage(reminder.telegramUserId, `⏰ Starting soon!\n\n${placeCaption(p)}`, {
          parse_mode: "HTML",
          reply_markup: { inline_keyboard: placeButtons(p, { ...cfg, botUsername: cfg.botUsername ?? bot.botInfo?.username }, { share: false }) },
          link_preview_options: { is_disabled: true },
        });
        sent++;
      } catch (err) {
        if (!(err instanceof GrammyError)) throw err;
        logger.warn({ err: err.description, reminderId: reminder.id }, "Reminder not delivered");
      }
    }
    await db().update(botReminders).set({ sentAt: now }).where(eq(botReminders.id, reminder.id));
  }
  return sent;
}
