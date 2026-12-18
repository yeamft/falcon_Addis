import type { RequestHandler } from "express";
import { webhookCallback, type Bot } from "grammy";
import { env } from "../config/env";
import { logger } from "../lib/logger";
import { createBot, sendDueReminders, type BotConfig } from "./bot";

let running: { bot: Bot; webhook?: RequestHandler; timer: NodeJS.Timeout } | null = null;

const config = (): BotConfig => ({
  appUrl: env.APP_URL || undefined,
  appName: env.TELEGRAM_APP_NAME || undefined,
  publicApiUrl: env.PUBLIC_URL,
});

/**
 * Starts the Telegram bot inside the API process when TELEGRAM_BOT_MODE is "polling" (local
 * development: no public URL needed) or "webhook" (production: Telegram posts updates to
 * /api/telegram/webhook). Reminders are checked every minute either way.
 */
export async function startBot(): Promise<void> {
  if (env.TELEGRAM_BOT_MODE === "off" || !env.TELEGRAM_BOT_TOKEN) return;
  const cfg = config();
  const bot = createBot(env.TELEGRAM_BOT_TOKEN, cfg);
  await bot.init();
  await bot.api.setMyCommands([
    { command: "tonight", description: "Events tonight and tomorrow" },
    { command: "events", description: "Upcoming events" },
    { command: "help", description: "How to search" },
  ]);

  let webhook: RequestHandler | undefined;
  if (env.TELEGRAM_BOT_MODE === "webhook") {
    if (!env.PUBLIC_URL || !env.TELEGRAM_WEBHOOK_SECRET) {
      throw new Error("Webhook mode needs PUBLIC_URL (https) and TELEGRAM_WEBHOOK_SECRET");
    }
    await bot.api.setWebhook(`${env.PUBLIC_URL}/api/telegram/webhook`, {
      secret_token: env.TELEGRAM_WEBHOOK_SECRET,
      allowed_updates: ["message", "callback_query", "inline_query"],
    });
    webhook = webhookCallback(bot, "express", { secretToken: env.TELEGRAM_WEBHOOK_SECRET });
  } else {
    // Polling and a webhook can't both be active for one bot.
    await bot.api.deleteWebhook();
    void bot.start({ allowed_updates: ["message", "callback_query", "inline_query"] });
  }

  const timer = setInterval(() => {
    sendDueReminders(bot, cfg).catch((err) => logger.error({ err: (err as Error).message }, "Reminder run failed"));
  }, 60_000);
  timer.unref();
  running = { bot, webhook, timer };
  logger.info({ mode: env.TELEGRAM_BOT_MODE, username: bot.botInfo.username }, "Telegram bot started");
}

export async function stopBot(): Promise<void> {
  if (!running) return;
  clearInterval(running.timer);
  if (!running.webhook) await running.bot.stop();
  running = null;
}

/** POST /api/telegram/webhook: Telegram's updates in webhook mode; 404 otherwise. */
export const telegramWebhook: RequestHandler = (req, res, next) => {
  if (!running?.webhook) return res.status(404).json({ message: "Not found" });
  return running.webhook(req, res, next);
};
