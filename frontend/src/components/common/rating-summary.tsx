import { RatingDistribution } from "@/utils/api/books";
import { RatingStars } from "./rating-stars";

const RATINGS = [5, 4, 3, 2, 1] as const;

interface RatingSummaryProps {
  average: number;
  count: number;
  distribution: RatingDistribution;
}

export default function RatingSummary({
  average,
  count,
  distribution,
}: RatingSummaryProps) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="font-serif text-5xl font-semibold leading-none">
          {average.toFixed(1)}
        </span>
        <div>
          <RatingStars value={average} className="text-xl" />
          <p className="text-sm text-muted-foreground">
            <span className="sr-only">out of 5, </span>
            {count} {count === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>

      <ul className="mt-5 space-y-2 text-sm">
        {RATINGS.map((rating) => {
          const ratingCount = distribution[rating] ?? 0;

          return (
            <li key={rating} className="flex items-center gap-3">
              <span className="w-12 shrink-0">
                {rating} {rating === 1 ? "star" : "stars"}
              </span>
              <span
                aria-hidden="true"
                className="h-2 flex-1 overflow-hidden rounded-full bg-secondary"
              >
                <span
                  className="block h-full rounded-full bg-rating"
                  style={{ width: `${(ratingCount / count) * 100}%` }}
                />
              </span>
              <span className="w-6 shrink-0 text-right tabular-nums text-muted-foreground">
                {ratingCount}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
