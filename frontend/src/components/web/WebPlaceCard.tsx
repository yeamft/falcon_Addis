import { Link } from "@tanstack/react-router";
import { Bookmark, MapPin, ShieldCheck, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import type { Destination } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/hooks/use-app-store";
import { TYPE_LABEL } from "@/lib/categories";
import { cardPriceLabel } from "@/lib/pricing";
import { isRated, ratingText } from "@/lib/rating";
import { LazyImage } from "@/components/ui/lazy-image";

export function WebPlaceCard({ place }: { place: Destination }) {
  const { savedPlaceIds, toggleSave } = useAppStore();
  const saved = savedPlaceIds.includes(place.id);

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <Link to="/places/$id" params={{ id: place.id }} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          <LazyImage
            src={place.image}
            alt={place.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          {place.scoutVerified && (
            <Badge className="absolute left-3 top-3 gap-1 shadow-md">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </Badge>
          )}
          <Badge
            variant={place.isOpen ? "default" : "secondary"}
            className={cn(
              "absolute right-3 top-3 shadow-md",
              !place.isOpen && "bg-foreground/80 text-background",
            )}
          >
            {place.isOpen ? "Open" : "Closed"}
          </Badge>
        </div>
        <CardContent className="p-4 pb-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {place.cuisine ?? TYPE_LABEL[place.type]} · {place.neighborhood}
          </p>
          <h3 className="mt-1 line-clamp-1 font-display text-base font-bold tracking-tight transition-colors group-hover:text-primary">
            {place.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {place.tagline}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              <span className="text-sm font-bold">{ratingText(place)}</span>
              {isRated(place) && (
                <span className="text-xs text-muted-foreground">({place.reviewCount})</span>
              )}
            </div>
            {cardPriceLabel(place) && (
              <Badge variant="outline" className="font-semibold">
                {cardPriceLabel(place)}
              </Badge>
            )}
          </div>
          {place.type === "event" && place.eventDate && (
            <Badge variant="secondary" className="mt-2">
              {place.eventDate}
            </Badge>
          )}
        </CardContent>
      </Link>
      <CardFooter className="flex items-center justify-between border-t bg-muted/30 px-4 py-3">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          {place.neighborhood}
        </span>
        <Button
          type="button"
          variant={saved ? "secondary" : "ghost"}
          size="sm"
          className="h-8 gap-1.5"
          onClick={() => toggleSave(place.id)}
        >
          <Bookmark className={cn("h-3.5 w-3.5", saved && "fill-current")} />
          {saved ? "Saved" : "Save"}
        </Button>
      </CardFooter>
    </Card>
  );
}
