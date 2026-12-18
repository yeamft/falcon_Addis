import type { InlineKeyboardButton } from "grammy/types";
import type { GoodFor } from "../types";
import type { BotPlace } from "./search";

/** Where buttons send people: the Mini App, or the website when there's no Mini App yet. */
export interface LinkConfig {
  /** Public https address of the web app (also the Mini App's URL in @BotFather). */
  appUrl?: string;
  /** Bot username and Mini App short name, for t.me links that open the Mini App. */
  botUsername?: string;
  appName?: string;
}

const GOOD_FOR: Record<GoodFor, string> = {
  couples: "Couples",
  romantic: "Romantic",
  working: "Working",
  family: "Family",
  birthday: "Birthdays",
  groups: "Groups",
};

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const etb = (n: number) => `${Math.round(n).toLocaleString("en-US")} ETB`;

function dateLabel(iso: string): string {
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Addis_Ababa",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
  return `${day.replace(",", "")} · ${time}`;
}

/** The card text for a place or event (Telegram HTML). */
export function placeCaption(p: BotPlace, extra?: { km?: number }): string {
  const lines = [`<b>${escapeHtml(p.name)}</b>`];
  const where = [p.kind === "event" ? p.venueName : null, p.neighborhood].filter(Boolean).join(", ");
  lines.push(`${escapeHtml(p.kind === "event" ? p.category : p.category === "Cafe" ? "Café" : p.category)} · ${escapeHtml(where)}`);
  if (extra?.km != null) lines.push(`📍 ${extra.km < 1 ? `${Math.round(extra.km * 1000)} m` : `${extra.km.toFixed(1)} km`} away`);

  if (p.kind === "event") {
    if (p.startsAt) lines.push(`📅 ${dateLabel(p.startsAt)}`);
    if (p.eventPrice) lines.push(`🎟 ${escapeHtml(p.eventPrice)}`);
  } else if (p.spend) {
    lines.push(p.spend.max === 0 ? "💰 Free to visit" : `💰 ${p.spend.min === p.spend.max ? etb(p.spend.min) : `${Math.round(p.spend.min).toLocaleString("en-US")}–${etb(p.spend.max)}`} per person`);
  }

  if (p.goodFor.length) lines.push(`👥 Good for: ${p.goodFor.map((g) => GOOD_FOR[g]).join(", ")}`);
  const extras = [p.wifi && p.wifi !== "none" ? `${p.wifi === "fast" ? "Fast" : p.wifi === "good" ? "Good" : "Slow"} Wi-Fi` : null, p.parking && p.parking !== "none" ? `${p.parking[0].toUpperCase()}${p.parking.slice(1)} parking` : null].filter(Boolean);
  if (extras.length) lines.push(`ℹ️ ${extras.join(" · ")}`);
  if (p.lastVerifiedAt) {
    lines.push(`✅ Checked by our team on ${new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Addis_Ababa", day: "numeric", month: "short", year: "numeric" }).format(new Date(p.lastVerifiedAt))}`);
  }
  if (p.description && p.source === "manual") {
    const d = p.description.length > 160 ? `${p.description.slice(0, 157).trimEnd()}…` : p.description;
    lines.push("", escapeHtml(d));
  }
  return lines.join("\n");
}

/** A link that opens the place: the Mini App when configured, else the website. */
export function openLink(p: BotPlace, cfg: LinkConfig): string | null {
  if (cfg.botUsername && cfg.appName) {
    return `https://t.me/${cfg.botUsername}/${cfg.appName}?startapp=${p.kind === "event" ? "event" : "place"}_${p.id}`;
  }
  return cfg.appUrl ? `${cfg.appUrl.replace(/\/$/, "")}/places/${encodeURIComponent(p.id)}` : null;
}

/** First image as an absolute https URL Telegram can fetch, or null. */
export function photoUrl(p: BotPlace, publicApiUrl: string): string | null {
  const src = p.images[0];
  if (!src) return null;
  if (/^https:\/\//i.test(src)) return src;
  if (src.startsWith("/uploads/") && /^https:\/\//i.test(publicApiUrl)) return `${publicApiUrl.replace(/\/$/, "")}${src}`;
  return null;
}

/**
 * Buttons under a card: Open, Directions, and (events) Remind me, plus Share, which lets the
 * person pick a chat and post the card there through inline mode.
 */
export function placeButtons(p: BotPlace, cfg: LinkConfig, opts: { share?: boolean } = {}): InlineKeyboardButton[][] {
  const first: InlineKeyboardButton[] = [];
  const open = openLink(p, cfg);
  if (open) first.push({ text: p.kind === "event" ? "🎟 Open" : "Open", url: open });
  if (p.latitude != null && p.longitude != null) {
    first.push({ text: "🧭 Directions", url: `https://www.google.com/maps/dir/?api=1&destination=${p.latitude},${p.longitude}` });
  } else if (p.mapUrl) {
    first.push({ text: "🧭 Directions", url: p.mapUrl });
  }
  const second: InlineKeyboardButton[] = [];
  if (p.kind === "event" && p.startsAt && new Date(p.startsAt) > new Date()) {
    second.push({ text: "⏰ Remind me", callback_data: `remind:${p.id}`.slice(0, 64) });
  }
  if (opts.share !== false) second.push({ text: "↗️ Share", switch_inline_query: `place:${p.id}` });
  return [first, second].filter((row) => row.length > 0);
}

/** One line summing up what was searched, e.g. "Romantic · Restaurant · Bole · up to 1,500 ETB". */
export function querySummary(q: { goodFor?: GoodFor; category?: string; neighborhood?: string; maxBudget?: number; text?: string }): string {
  return [
    q.goodFor && GOOD_FOR[q.goodFor],
    q.category && (q.category === "event" ? "Events" : q.category === "Cafe" ? "Café" : q.category),
    q.neighborhood,
    q.maxBudget != null && `up to ${etb(q.maxBudget)}`,
    q.text && `"${escapeHtml(q.text)}"`,
  ]
    .filter(Boolean)
    .join(" · ");
}
