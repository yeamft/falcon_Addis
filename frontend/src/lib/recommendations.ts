import type { Destination } from "@/lib/mock-data";
import type { AppUser } from "@/types/app";

export function getForYouFeed(
  places: Destination[],
  user: AppUser | null,
  hour: number,
): Destination[] {
  let scored = places.map((p) => {
    let score = p.rating * 10;
    if (user?.neighborhood === p.neighborhood) score += 15;
    if (user?.preferences.interests.some((i) => p.tags.includes(i))) score += 20;
    if (hour >= 17 && p.tags.includes("rooftop")) score += 10;
    if (hour < 12 && (p.type === "cafe" || p.tags.includes("breakfast"))) score += 12;
    if (p.scoutVerified && p.verifiedAgo.includes("hour")) score += 8;
    return { place: p, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.map((s) => s.place);
}

export function getContextualSuggestion(hour: number, isFasting?: boolean): string {
  if (isFasting) return "Fasting hours — we've prioritized quiet cafés and early dinners.";
  if (hour < 11) return "Morning pick: specialty coffee and brunch spots near you.";
  if (hour < 17) return "Afternoon: hidden courtyards and cultural lunch spots.";
  if (hour < 21) return "Evening: rooftops and live music starting soon.";
  return "Late night: lounges and events with safe landmark routes.";
}
