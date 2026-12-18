import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { useAppStore } from "@/hooks/use-app-store";
import type { Destination } from "@/lib/mock-data";
import type { ShownReview } from "@/lib/place-reviews";

type Variant = "web" | "mobile";

const dateFmt = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" });

/** Review list plus a form to write one. Rating input is a row of stars on both layouts. */
export function PlaceReviews({
  place,
  reviews,
  variant,
  onPosted,
}: {
  place: Destination;
  reviews: ShownReview[];
  variant: Variant;
  onPosted?: () => void;
}) {
  const { user, addReview } = useAppStore();
  const [text, setText] = useState("");
  const [rating, setRating] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const web = variant === "web";
  const muted = web ? "text-[var(--web-muted)]" : "text-muted-foreground";
  const strong = web ? "text-[var(--web-brown-dark)]" : "text-foreground";
  const card = web ? "web-card p-5" : "rounded-2xl bg-card p-4 ring-1 ring-border";
  const shown = showAll ? reviews : reviews.slice(0, web ? 6 : 3);

  const submit = () => {
    if (!rating || text.trim().length < 3) return;
    addReview({ placeId: place.id, author: user?.name ?? "Guest", text: text.trim(), rating });
    setText("");
    setRating(0);
    toast.success("Thanks, your review is posted");
    // Give the server a moment to save it, then show the shared list.
    window.setTimeout(() => onPosted?.(), 800);
  };

  const form = (
    <div className={`${card} space-y-3`}>
      <p className={`font-semibold ${strong}`}>Write a review</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Your rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={rating === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => setRating(n)}
            className="rounded p-0.5 transition hover:scale-110"
          >
            <Star
              className={`h-6 w-6 ${n <= rating ? "fill-amber-500 text-amber-500" : "text-muted-foreground/35"}`}
            />
          </button>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What should visitors know? Food, prices, how to find it…"
        rows={web ? 5 : 3}
        maxLength={2000}
        className={
          web
            ? "w-full resize-none rounded-lg border border-[var(--web-border)] bg-[var(--web-bg)] px-3 py-2.5 text-sm outline-none focus:border-[var(--web-tan)] focus:ring-[3px] focus:ring-[var(--web-tan)]/15"
            : "w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm"
        }
      />
      <button
        type="button"
        disabled={!rating || text.trim().length < 3}
        onClick={submit}
        className={
          web
            ? "web-btn-primary w-full disabled:opacity-50"
            : "w-full rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50"
        }
      >
        Post review
      </button>
      {!user && (
        <p className={`text-xs ${muted}`}>Sign in so your review is shared with everyone.</p>
      )}
    </div>
  );

  const list =
    reviews.length === 0 ? (
      <div className={`${card} flex flex-col items-center py-10 text-center`}>
        <Star className={`h-8 w-8 ${muted} opacity-50`} />
        <p className={`mt-3 font-medium ${strong}`}>No reviews yet</p>
        <p className={`mt-1 text-sm ${muted}`}>Be the first to share a useful tip.</p>
      </div>
    ) : (
      <div className="space-y-3">
        {shown.map((r) => (
          <article key={r.key} className={card}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`font-semibold ${strong}`}>{r.author}</p>
                <p className={`text-xs ${muted}`}>
                  {dateFmt.format(new Date(r.createdAt))}
                  {r.pending && " · saving…"}
                </p>
              </div>
              <Stars value={r.rating} />
            </div>
            <p className={`mt-2 text-sm leading-relaxed ${muted}`}>{r.text}</p>
          </article>
        ))}
        {reviews.length > shown.length && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className={`w-full text-sm font-semibold ${web ? "text-[var(--web-tan)]" : "text-primary"} hover:underline`}
          >
            Show all {reviews.length} reviews
          </button>
        )}
      </div>
    );

  return web ? (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      {list}
      <div className="lg:sticky lg:top-32 lg:self-start">{form}</div>
    </div>
  ) : (
    <div className="space-y-3">
      {list}
      {form}
    </div>
  );
}

export function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span className="flex shrink-0 gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${size} ${n <= Math.round(value) ? "fill-amber-500 text-amber-500" : "text-muted-foreground/30"}`}
        />
      ))}
    </span>
  );
}
