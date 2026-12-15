/** A place has a rating only once someone has reviewed it; until then it is shown as "New". */
export function isRated(d: { reviewCount: number }): boolean {
  return d.reviewCount > 0;
}

/** "4.6" for reviewed places, "New" otherwise. */
export function ratingText(d: { rating: number; reviewCount: number }): string {
  return isRated(d) ? d.rating.toFixed(1) : "New";
}
