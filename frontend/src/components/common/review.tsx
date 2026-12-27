import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format";
import { Review as ReviewModel } from "@/utils/api/books";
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
};

export default function Review({ review }: ReviewProps) {
  const { reviewer_name, text, rating, created_at, summary, tags } = review;
  const status = review.ai_enrichment_status ?? "completed";
  const isPending = status === "pending" || status === "processing";
  const isCompleted = status === "completed";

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

      {isCompleted && summary && (
        <p className="mt-3 max-w-[70ch] border-l-2 pl-3 text-sm leading-6 text-muted-foreground">
          <span className="font-medium text-foreground">AI summary:</span>{" "}
          {summary}
        </p>
      )}

      {isPending && (
        <p className="mt-3 text-sm text-muted-foreground">
          Writing an AI summary…
        </p>
      )}

      {status === "failed" && (
        <p className="mt-3 text-sm text-muted-foreground">
          The AI summary is not available for this review.
        </p>
      )}

      {isCompleted && tags && tags.length > 0 && (
        <ul aria-label="Topics" className="mt-3 flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <li key={`${tag}-${index}`}>
              <Badge variant="secondary">{tag}</Badge>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
