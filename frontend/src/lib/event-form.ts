/**
 * Pure helpers for the event form: Addis Ababa date/time conversion, ticket drafts, and
 * validation. Addis Ababa is UTC+3 all year (no daylight saving), so conversion doesn't
 * depend on the browser's time zone.
 */
import type { ApiTicketType, ApiTicketWave, TicketTypeInput, WaveTrigger } from "@/lib/api-client";

const ADDIS_OFFSET_MS = 3 * 3600_000;

/** "2026-12-21" + "17:30" (Addis time) → ISO string; null without a date. */
export function addisToIso(date: string, time: string): string | null {
  if (!date) return null;
  return new Date(`${date}T${time || "00:00"}:00+03:00`).toISOString();
}

/** ISO string → { date: "2026-12-21", time: "17:30" } in Addis time. */
export function isoToAddis(iso?: string | null): { date: string; time: string } {
  if (!iso) return { date: "", time: "" };
  const shifted = new Date(new Date(iso).getTime() + ADDIS_OFFSET_MS).toISOString();
  return { date: shifted.slice(0, 10), time: shifted.slice(11, 16) };
}

/** Today's date in Addis, as "YYYY-MM-DD". */
export function addisToday(): string {
  return isoToAddis(new Date().toISOString()).date;
}

let keySeq = 0;
const newKey = () => `k${++keySeq}`;

export interface WaveDraft {
  key: string;
  id?: string;
  name: string;
  description: string;
  price: string;
  quantity: string;
  maxPerOrder: string;
  trigger: WaveTrigger;
  startDate: string;
  startTime: string;
  sold: number;
}

export interface TicketDraft {
  key: string;
  id?: string;
  /** Also the name of wave 1. */
  name: string;
  description: string;
  waves: WaveDraft[];
}

export function newWave(position: number, base?: Partial<WaveDraft>): WaveDraft {
  return {
    key: newKey(),
    name: position === 1 ? "Regular" : `Wave ${position}`,
    description: "",
    price: "",
    quantity: "",
    maxPerOrder: "",
    trigger: position === 1 ? "default" : "date",
    startDate: "",
    startTime: "",
    sold: 0,
    ...base,
  };
}

export function newTicket(name = "Regular"): TicketDraft {
  return { key: newKey(), name, description: "", waves: [newWave(1, { name })] };
}

const waveToDraft = (w: ApiTicketWave): WaveDraft => {
  const { date, time } = isoToAddis(w.startsAt);
  return {
    key: newKey(),
    id: w.id,
    name: w.name,
    description: w.description ?? "",
    price: String(w.price),
    quantity: String(w.quantity),
    maxPerOrder: w.maxPerOrder ? String(w.maxPerOrder) : "",
    trigger: w.trigger,
    startDate: date,
    startTime: time,
    sold: w.sold,
  };
};

export function ticketsToDrafts(types: ApiTicketType[]): TicketDraft[] {
  return types.map((t) => ({
    key: newKey(),
    id: t.id,
    name: t.name,
    description: t.description ?? "",
    waves: t.waves.map(waveToDraft),
  }));
}

const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

/** Problems with one ticket type, for its "Needs details" badge. Empty when it's complete. */
export function ticketProblems(t: TicketDraft): string[] {
  const problems: string[] = [];
  if (!t.name.trim()) problems.push("Name the ticket");
  t.waves.forEach((w, i) => {
    const label = i === 0 ? "" : `${w.name || `Wave ${i + 1}`}: `;
    const price = num(w.price);
    const qty = num(w.quantity);
    if (!(price >= 0)) problems.push(`${label}add a price`);
    if (!(Number.isInteger(qty) && qty > 0)) problems.push(`${label}add how many are on sale`);
    else if (qty < w.sold) problems.push(`${label}${w.sold} already sold`);
    if (w.maxPerOrder.trim() && !(Number.isInteger(num(w.maxPerOrder)) && num(w.maxPerOrder) > 0)) {
      problems.push(`${label}per-order limit must be a whole number`);
    }
    if (i > 0 && !w.name.trim()) problems.push(`Wave ${i + 1}: add a name`);
    if (i > 0 && w.trigger === "date" && !w.startDate) problems.push(`${label}pick when it starts`);
  });
  let last = 0;
  for (const w of t.waves.slice(1)) {
    if (w.trigger !== "date" || !w.startDate) continue;
    const at = new Date(addisToIso(w.startDate, w.startTime)!).getTime();
    if (at <= last) {
      problems.push("Dated waves must start in order");
      break;
    }
    last = at;
  }
  return problems;
}

/** One-line summary under a ticket's name. */
export function ticketSummary(t: TicketDraft): string {
  const first = t.waves[0];
  const price = num(first.price);
  const qty = num(first.quantity);
  const parts = [
    price >= 0 ? (price === 0 ? "Free" : `${price.toLocaleString("en-US")} ETB`) : "No price yet",
    Number.isInteger(qty) && qty > 0 ? `${qty} tickets` : "No quantity yet",
  ];
  if (t.waves.length > 1) parts.push(`${t.waves.length} waves`);
  return parts.join(" · ");
}

/** Error for the ticket list as a whole (duplicate names), or null. */
export function ticketListProblem(tickets: TicketDraft[]): string | null {
  const seen = new Set<string>();
  for (const t of tickets) {
    const key = t.name.trim().toLowerCase();
    if (!key) continue;
    if (seen.has(key))
      return `Two ticket types are called "${t.name.trim()}". Give each a different name.`;
    seen.add(key);
  }
  return null;
}

export function draftsToInput(tickets: TicketDraft[]): TicketTypeInput[] {
  return tickets.map((t) => ({
    id: t.id,
    name: t.name.trim(),
    description: t.description.trim() || undefined,
    waves: t.waves.map((w, i) => ({
      id: w.id,
      name: i === 0 ? t.name.trim() : w.name.trim(),
      description: w.description.trim() || undefined,
      price: Number(w.price),
      quantity: Number(w.quantity),
      maxPerOrder: w.maxPerOrder.trim() ? Number(w.maxPerOrder) : null,
      trigger: i === 0 ? "default" : w.trigger,
      startsAt: i > 0 && w.trigger === "date" ? addisToIso(w.startDate, w.startTime) : null,
    })),
  }));
}
