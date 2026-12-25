import eventOne from "@/assets/event-1.jpg";
import placeOne from "@/assets/place-1.jpg";
import placeTwo from "@/assets/place-2.jpg";
import placeThree from "@/assets/place-3.jpg";
import placeFour from "@/assets/place-4.jpg";

const TRENDING_BACKGROUNDS = [
  { src: placeOne, label: "Trending café in Addis Ababa" },
  { src: placeTwo, label: "Popular restaurant in Addis Ababa" },
  { src: eventOne, label: "Live event in Addis Ababa" },
  { src: placeThree, label: "Scout verified cultural place" },
  { src: placeFour, label: "Trending outdoor destination" },
] as const;

const SCROLLING_BACKGROUNDS = [...TRENDING_BACKGROUNDS, ...TRENDING_BACKGROUNDS];

export function WebHeroBackground() {
  return (
    <div className="web-hero-media" aria-hidden>
      <div className="web-hero-media__track">
        {SCROLLING_BACKGROUNDS.map((image, index) => (
          <div className="web-hero-media__panel" key={`${image.label}-${index}`}>
            <img
              src={image.src}
              alt=""
              className="web-hero-media__img"
              fetchPriority={index === 0 ? "high" : "auto"}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
