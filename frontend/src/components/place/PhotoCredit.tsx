import type { Destination } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

/**
 * "Photo: author · licence" for the image shown, linking to its source page. Free licences
 * such as CC BY-SA require this credit. Renders nothing for images that need none.
 */
export function PhotoCredit({
  place,
  index = 0,
  className,
}: {
  place: Destination;
  index?: number;
  className?: string;
}) {
  const credit = place.imageCredits?.[index];
  if (!credit) return null;
  return (
    <p className={cn("text-xs", className)}>
      Photo:{" "}
      <a href={credit.page} target="_blank" rel="noopener noreferrer" className="underline">
        {credit.author}
      </a>{" "}
      · {credit.license}
    </p>
  );
}
