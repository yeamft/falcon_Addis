import type { DestinationType } from "@/lib/categories";

/**
 * Picture for a place that has no photo yet: a soft colour field with the category's icon
 * (lucide shapes), as an SVG data URL usable anywhere an image URL is. It never pretends to
 * be a photo of the place.
 */

type Art = { from: string; to: string; ink: string; icon: string };

const ICON = {
  utensils:
    '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  coffee:
    '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  bed: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
  trees:
    '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"/><path d="M7 16v6"/><path d="M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>',
  landmark:
    '<path d="M10 18v-7"/><path d="M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>',
  church:
    '<path d="M10 9h4"/><path d="M12 7v5"/><path d="M14 21v-3a2 2 0 0 0-4 0v3"/><path d="m18 9 3.52 2.147a1 1 0 0 1 .48.854V19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6.999a1 1 0 0 1 .48-.854L6 9"/><path d="M6 21V7a1 1 0 0 1 .376-.782l5-3.999a1 1 0 0 1 1.249.001l5 4A1 1 0 0 1 18 7v14"/>',
  fun: '<circle cx="12" cy="12" r="2"/><path d="M12 2v4"/><path d="m6.8 15-3.5 2"/><path d="m20.7 7-3.5 2"/><path d="M6.8 9 3.3 7"/><path d="m20.7 17-3.5-2"/><path d="m9 22 3-8 3 8"/><path d="M8 22h8"/><path d="M18 18.7a9 9 0 1 0-12 0"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  bag: '<path d="M16 10a4 4 0 0 1-8 0"/><path d="M3.103 6.034h17.794"/><path d="M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z"/>',
  waves:
    '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  palm: '<path d="M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4"/><path d="M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3"/><path d="M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35"/><path d="M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14"/>',
  calendar:
    '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/>',
};

const ART: Record<DestinationType, Art> = {
  restaurant: { from: "#f6e3d3", to: "#ecc9ab", ink: "#8a4b22", icon: ICON.utensils },
  cafe: { from: "#efe2d6", to: "#dcc1a6", ink: "#6b4126", icon: ICON.coffee },
  hotel: { from: "#e1e7f2", to: "#c5d1e8", ink: "#34507f", icon: ICON.bed },
  park: { from: "#e1efdf", to: "#c3dfbd", ink: "#2f6b34", icon: ICON.trees },
  museum: { from: "#ece4f2", to: "#d6c7e6", ink: "#5b3f80", icon: ICON.landmark },
  resort: { from: "#dff0ee", to: "#bfe1dc", ink: "#226b62", icon: ICON.palm },
  entertainment: { from: "#f4e0e6", to: "#e6c0cd", ink: "#86324f", icon: ICON.music },
  pool: { from: "#dcecf6", to: "#b9d9ee", ink: "#1f5f87", icon: ICON.waves },
  attraction: { from: "#f3ead6", to: "#e5d3a8", ink: "#7a5a16", icon: ICON.landmark },
  market: { from: "#f5e6d8", to: "#e8ccb0", ink: "#844a1e", icon: ICON.bag },
  event: { from: "#ede1f3", to: "#d8c0e7", ink: "#6a2f86", icon: ICON.calendar },
};

const cache = new Map<string, string>();

/**
 * The card for a place's type. `hint` (category and tags) picks a closer icon where one
 * exists: a church for places of worship, a ferris wheel for amusement parks.
 */
export function categoryArt(type: DestinationType, hint = ""): string {
  const h = hint.toLowerCase();
  const icon = /worship|church|cathedral|monastery|mosque/.test(h)
    ? ICON.church
    : /amusement|gaming|arcade|theme park/.test(h)
      ? ICON.fun
      : undefined;
  const key = `${type}|${icon ? h : ""}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const a = ART[type] ?? ART.attraction;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a.from}"/><stop offset="1" stop-color="${a.to}"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><circle cx="400" cy="300" r="120" fill="#ffffff" fill-opacity="0.45"/><g transform="translate(328 228) scale(6)" fill="none" stroke="${a.ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${icon ?? a.icon}</g></svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  cache.set(key, url);
  return url;
}

/** True for the cards above, so pages can skip "photo" wording and credits for them. */
export const isCategoryArt = (src: string | undefined) => !!src?.startsWith("data:image/svg+xml");
