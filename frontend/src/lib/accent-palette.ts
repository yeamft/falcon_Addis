import type { AccentPalette } from "@/types/app";

export const ACCENT_PALETTES: readonly AccentPalette[] = [
  "terracotta",
  "teal",
  "indigo",
  "ochre",
] as const;

/** Browser UI / map stroke (approximate match to OKLCH primaries). */
export const ACCENT_THEME_HEX: Record<AccentPalette, string> = {
  terracotta: "#d7371d",
  teal: "#1e6560",
  indigo: "#4f46b5",
  ochre: "#a67c18",
};

export function normalizeAccentPalette(value: unknown): AccentPalette {
  if (value === "terracotta" || value === "teal" || value === "indigo" || value === "ochre") {
    return value;
  }
  // "green" was the old default; it and anything unknown fall back to the new default.
  return "terracotta";
}
