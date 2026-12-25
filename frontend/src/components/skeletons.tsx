/**
 * Placeholders shaped like the real cards and rows, shown while the catalog loads so the
 * page keeps its layout instead of flashing "nothing found".
 */
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/** Screen readers hear one "Loading" instead of a pile of empty boxes. */
function Loading({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-label="Loading" aria-busy className={className}>
      {children}
    </div>
  );
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Like WebPlaceCard / PlaceCard: a 4:3 photo, then a few lines of text. */
export function PlaceCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border bg-card", className)}>
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <div className="flex justify-between pt-1">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-12" />
        </div>
      </div>
    </div>
  );
}

/** Like WebPlaceRow / PlaceRow: a square photo beside a few lines. */
export function PlaceRowSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex items-center gap-4 rounded-2xl border border-border bg-card p-3",
        className,
      )}
    >
      <Skeleton className="h-20 w-20 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1 space-y-2">
        <Skeleton className="h-2.5 w-16" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}

/** className replaces the default grid, so a page can pass its own grid class. */
export function PlaceGridSkeleton({
  count = 6,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <Loading className={className ?? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}>
      {times(count).map((i) => (
        <PlaceCardSkeleton key={i} />
      ))}
    </Loading>
  );
}

export function PlaceListSkeleton({
  count = 5,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <Loading className={cn("space-y-3", className)}>
      {times(count).map((i) => (
        <PlaceRowSkeleton key={i} />
      ))}
    </Loading>
  );
}

/** A home-page shelf: a heading and a row of cards that scrolls sideways. */
export function ShelfSkeleton({ cards = 4, className }: { cards?: number; className?: string }) {
  return (
    <div className={className}>
      <Skeleton className="mb-4 h-6 w-48" />
      <div className="flex gap-4 overflow-hidden">
        {times(cards).map((i) => (
          <PlaceCardSkeleton key={i} className="w-64 shrink-0" />
        ))}
      </div>
    </div>
  );
}

export function ShelvesSkeleton({
  shelves = 3,
  className,
}: {
  shelves?: number;
  className?: string;
}) {
  return (
    <Loading className={cn("space-y-10", className)}>
      {times(shelves).map((i) => (
        <ShelfSkeleton key={i} />
      ))}
    </Loading>
  );
}

/** A place page: a wide photo, the title, and a few paragraphs. */
export function PlaceDetailSkeleton({ className }: { className?: string }) {
  return (
    <Loading className={cn("space-y-6", className)}>
      <Skeleton className="aspect-[16/9] w-full rounded-2xl" />
      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
      </div>
    </Loading>
  );
}
