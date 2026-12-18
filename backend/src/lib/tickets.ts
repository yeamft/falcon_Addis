import type { TicketWave } from "../types";

type WaveState = Pick<TicketWave, "id" | "trigger" | "startsAt" | "quantity" | "sold">;

/**
 * The wave on sale right now, walking the chain in order: wave 1 is live first; a later
 * wave takes over once its date has passed ("date") or the wave before it has sold out
 * ("sell_out"). Returns null when the live wave is sold out and nothing has replaced it
 * yet (sold out for good, or waiting for a dated wave).
 */
export function currentWaveId(waves: WaveState[], now = new Date()): string | null {
  if (waves.length === 0) return null;
  let current = waves[0];
  for (let i = 1; i < waves.length; i++) {
    const next = waves[i];
    const takesOver =
      next.trigger === "date"
        ? !!next.startsAt && new Date(next.startsAt) <= now
        : next.trigger === "sell_out" && current.sold >= current.quantity;
    if (!takesOver) break;
    current = next;
  }
  return current.sold >= current.quantity ? null : current.id;
}

/** "From 500 ETB", for cards and older clients that only read eventPrice. */
export function priceSummary(prices: { price: number; currency: string }[]): string | null {
  if (prices.length === 0) return null;
  const lowest = prices.reduce((a, b) => (b.price < a.price ? b : a));
  if (lowest.price === 0) return prices.every((p) => p.price === 0) ? "Free" : "From free";
  const amount = Number.isInteger(lowest.price) ? lowest.price.toLocaleString("en-US") : lowest.price.toFixed(2);
  return prices.length > 1 ? `From ${amount} ${lowest.currency}` : `${amount} ${lowest.currency}`;
}
