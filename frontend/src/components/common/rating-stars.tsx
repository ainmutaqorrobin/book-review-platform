import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const STAR_COUNT = 5;

function StarRow({ className }: { className: string }) {
  return (
    <span className={cn("flex w-max", className)}>
      {Array.from({ length: STAR_COUNT }, (_, index) => (
        <Star key={index} className="size-[1em] shrink-0 fill-current" />
      ))}
    </span>
  );
}

/**
 * Decorative stars, sized by font size. Always show the number beside them:
 * the colour alone is too light to carry the meaning.
 */
export function RatingStars({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={cn("relative inline-flex", className)}>
      <StarRow className="text-rating-empty" />
      <span
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${(value / STAR_COUNT) * 100}%` }}
      >
        <StarRow className="text-rating" />
      </span>
    </span>
  );
}

/** One-line rating for cards: a star, the average and the review count. */
export function CompactRating({
  average,
  count = 0,
}: {
  average?: number | null;
  count?: number;
}) {
  if (average == null || count === 0) {
    return <p className="text-sm text-muted-foreground">No reviews yet</p>;
  }

  return (
    <p className="flex items-center gap-1 text-sm">
      <Star
        aria-hidden="true"
        className="size-4 shrink-0 fill-rating text-rating"
      />
      <span className="sr-only">Rated</span>
      <span className="font-semibold">{average.toFixed(1)}</span>
      <span className="sr-only">out of 5, {count} reviews</span>
      <span aria-hidden="true" className="text-muted-foreground">
        ({count})
      </span>
    </p>
  );
}
