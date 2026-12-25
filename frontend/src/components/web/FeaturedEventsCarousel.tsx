import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bookmark, Calendar, ChevronLeft, ChevronRight, MapPin, Pause, Play } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useAppStore } from "@/hooks/use-app-store";
import type { Destination } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { LazyImage } from "@/components/ui/lazy-image";

const AUTOPLAY_MS = 6000;

/** Big swipeable slides for the events worth leading with. */
export function FeaturedEventsCarousel({
  events,
  compact = false,
}: {
  events: Destination[];
  /** Phone layout: shorter slides, no arrow buttons. */
  compact?: boolean;
}) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    // Respect people who prefer less motion: no auto-advance.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setIndex(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    api.on("reInit", onSelect);
    return () => {
      api.off("select", onSelect);
      api.off("reInit", onSelect);
    };
  }, [api]);

  useEffect(() => {
    if (!api || !playing || hovering || events.length < 2) return;
    const timer = window.setInterval(() => api.scrollNext(), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [api, playing, hovering, events.length]);

  const go = useCallback((i: number) => api?.scrollTo(i), [api]);

  if (events.length === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured events"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={() => setHovering(false)}
    >
      <Carousel setApi={setApi} opts={{ loop: events.length > 1, align: "start" }}>
        <CarouselContent className="-ml-4">
          {events.map((e, i) => {
            const saved = savedPlaceIds.includes(e.id);
            return (
              <CarouselItem
                key={e.id}
                className={cn("pl-4", compact ? "basis-[88%]" : "basis-full lg:basis-[82%]")}
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${events.length}: ${e.name}`}
              >
                <article
                  className={cn(
                    "relative overflow-hidden rounded-3xl bg-neutral-900 text-white",
                    compact ? "aspect-[4/5]" : "aspect-[21/9] min-h-[20rem]",
                  )}
                >
                  <LazyImage
                    src={e.image}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                    eager={i === 0}
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/5"
                    aria-hidden
                  />
                  <div
                    className={cn(
                      "absolute inset-x-0 bottom-0 flex flex-col gap-3",
                      compact ? "p-5" : "p-8 lg:max-w-[70%]",
                    )}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span className="rounded-full bg-primary px-2.5 py-1 text-primary-foreground">
                        Featured
                      </span>
                      {e.eventDate && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 backdrop-blur-sm">
                          <Calendar className="h-3.5 w-3.5" /> {e.eventDate}
                        </span>
                      )}
                    </div>
                    <h3
                      className={cn(
                        "font-display font-bold leading-tight",
                        compact ? "text-2xl" : "text-3xl lg:text-4xl",
                      )}
                    >
                      {e.name}
                    </h3>
                    {!compact && <p className="line-clamp-2 text-white/85">{e.tagline}</p>}
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4" /> {e.neighborhood}
                      </span>
                      {e.eventPrice && (
                        <span className="font-semibold text-white">{e.eventPrice}</span>
                      )}
                    </p>
                    <div className="mt-1 flex gap-2">
                      <Link
                        to="/places/$id"
                        params={{ id: e.id }}
                        className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-neutral-900 transition hover:bg-white/90"
                      >
                        See details
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleSave(e.id)}
                        aria-pressed={saved}
                        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/40 bg-white/10 px-4 text-sm font-semibold backdrop-blur-sm transition hover:bg-white/20"
                      >
                        <Bookmark className={cn("h-4 w-4", saved && "fill-current")} />
                        {saved ? "Saved" : "Save"}
                      </button>
                    </div>
                  </div>
                </article>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      {events.length > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <div className="flex flex-1 items-center gap-1.5" role="group" aria-label="Choose slide">
            {events.map((e, i) => (
              <button
                key={e.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ${e.name}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "h-2 rounded-full transition-all",
                  i === index ? "w-6 bg-primary" : "w-2 bg-[var(--web-border)] hover:bg-primary/40",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            className="grid h-9 w-9 place-items-center rounded-full border border-[var(--web-border)] bg-card hover:bg-secondary"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          {!compact && (
            <>
              <button
                type="button"
                onClick={() => api?.scrollPrev()}
                aria-label="Previous event"
                className="grid h-9 w-9 place-items-center rounded-full border border-[var(--web-border)] bg-card hover:bg-secondary"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => api?.scrollNext()}
                aria-label="Next event"
                className="grid h-9 w-9 place-items-center rounded-full border border-[var(--web-border)] bg-card hover:bg-secondary"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
