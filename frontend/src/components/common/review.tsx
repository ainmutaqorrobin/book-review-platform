import { formatDate } from "@/lib/format";
import { Review as ReviewModel } from "@/utils/api/books";
import AiSummary from "./ai-summary";
import { RatingStars } from "./rating-stars";

type ReviewProps = {
  review: Pick<
    ReviewModel,
    | "reviewer_name"
    | "text"
    | "rating"
    | "created_at"
    | "summary"
    | "tags"
    | "ai_enrichment_status"
  >;
  isSummaryDelayed?: boolean;
  onCheckSummary?: () => void;
};

export default function Review({
  review,
  isSummaryDelayed,
  onCheckSummary,
}: ReviewProps) {
  const { reviewer_name, text, rating, created_at, summary, tags } = review;

  return (
    <article>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="font-semibold">{reviewer_name}</h3>
        <span className="flex items-center gap-1.5 text-sm">
          <RatingStars value={rating} className="text-base" />
          <span className="sr-only">Rated</span>
          <span className="font-semibold">{rating}/5</span>
        </span>
        <time
          dateTime={created_at}
          className="text-sm text-muted-foreground sm:ml-auto"
        >
          {formatDate(created_at)}
        </time>
      </header>

      <p className="mt-2 max-w-[70ch] whitespace-pre-line break-words leading-7">
        {text}
      </p>

      <AiSummary
        summary={summary}
        tags={tags}
        ai_enrichment_status={review.ai_enrichment_status}
        isDelayed={isSummaryDelayed}
        onCheckAgain={onCheckSummary}
      />
    </article>
  );
}
