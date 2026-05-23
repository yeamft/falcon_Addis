import { useState } from "react";

/** Bundled first (works offline); then CDN fallbacks */
const HERO_IMAGES = [
  "/images/hero-addis.jpg",
  "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=1920&q=85",
  "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1920&q=85",
] as const;

export function WebHeroBackground() {
  const [index, setIndex] = useState(0);

  return (
    <div className="web-hero-media" aria-hidden>
      <img
        src={HERO_IMAGES[index]}
        alt=""
        className="web-hero-media__img"
        fetchPriority="high"
        decoding="async"
        onError={() => {
          setIndex((i) => (i < HERO_IMAGES.length - 1 ? i + 1 : i));
        }}
      />
    </div>
  );
}
