import type { AccentPalette } from "@/types/app";

export const ACCENT_PALETTES: readonly AccentPalette[] = [
  "green",
  "teal",
  "indigo",
  "ochre",
] as const;

/** Browser UI / map stroke (approximate match to OKLCH primaries). */
export const ACCENT_THEME_HEX: Record<AccentPalette, string> = {
  green: "#2a7354",
  teal: "#1e6560",
  indigo: "#4f46b5",
  ochre: "#a67c18",
};

export function normalizeAccentPalette(value: unknown): AccentPalette {
  if (value === "green" || value === "teal" || value === "indigo" || value === "ochre") {
    return value;
  }
  return "green";
}
