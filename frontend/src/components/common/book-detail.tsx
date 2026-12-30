"use client";

import { startTransition, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { PaginationMeta } from "@/lib/fetcher";
import {
  getBookById,
  BookDetail as Model,
  Review as ReviewModel,
} from "@/utils/api/books";
import { getReviews } from "@/utils/api/reviews";
import BookActionsMenu from "./book-actions-menu";
import BookCover from "./book-cover";
import MessagePanel from "./message-panel";
import { RatingStars } from "./rating-stars";
import RatingSummary from "./rating-summary";
import Review from "./review";

interface BookDetailProps {
  bookId: number;
}

const REVIEWS_PER_PAGE = 5;
// The worker retries a failed summary after 30s and again after 60s, so polling
// has to outlast that. It slows down after the first 30s to stay well inside the
// API's global rate limit (100 requests per 15 minutes by default).
const REVIEW_ENRICHMENT_FAST_POLL_INTERVAL_MS = 5_000;
const REVIEW_ENRICHMENT_SLOW_POLL_INTERVAL_MS = 15_000;
const REVIEW_ENRICHMENT_FAST_POLL_PERIOD_MS = 30_000;
const REVIEW_ENRICHMENT_POLL_TIMEOUT_MS = 5 * 60_000;
const DEFAULT_REVIEW_PAGINATION: PaginationMeta = {
  page: 1,
  limit: REVIEWS_PER_PAGE,
  totalItems: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
};

function getPendingReviewIds(reviews: ReviewModel[]) {
  return reviews
    .slice(0, REVIEWS_PER_PAGE)
    .filter(
      (review) =>
        review.ai_enrichment_status === "pending" ||
        review.ai_enrichment_status === "processing",
    )
    .map((review) => review.id)
    .join(",");
}

export default function BookDetail({ bookId }: BookDetailProps) {
  const router = useRouter();
  const [book, setBook] = useState<Model | null>(null);
  const [reviews, setReviews] = useState<ReviewModel[]>([]);
  const [reviewPagination, setReviewPagination] = useState<PaginationMeta>(
    DEFAULT_REVIEW_PAGINATION,
  );
  const [error, setError] = useState<string | null>(null);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMoreReviews, setLoadingMoreReviews] = useState(false);

  const applyReviewPage = useCallback(
    (
      items: ReviewModel[],
      pagination: PaginationMeta,
      preserveLoadedPages = false,
    ) => {
      startTransition(() => {
        setReviews((currentReviews) => {
          if (!preserveLoadedPages) {
            return items;
          }

          return [...items, ...currentReviews.slice(REVIEWS_PER_PAGE)];
        });

        setReviewPagination((currentPagination) => {
          if (!preserveLoadedPages) {
            return pagination;
          }

          const activePage = Math.min(
            currentPagination.page,
            pagination.totalPages || 1,
          );

          return {
            ...pagination,
            page: activePage,
            hasPreviousPage: activePage > 1,
            hasNextPage: activePage < pagination.totalPages,
          };
        });
      });
    },
    [],
  );

  const refreshFirstReviewPage = useCallback(async () => {
    const response = await getReviews(bookId, {
      page: 1,
      limit: REVIEWS_PER_PAGE,
    });

    if (!response.success || !response.data) {
      throw new Error(response.message || "Failed to refresh reviews.");
    }

    applyReviewPage(
      response.data.items ?? [],
      response.data.pagination ?? DEFAULT_REVIEW_PAGINATION,
      true,
    );
    setReviewsError(null);
  }, [applyReviewPage, bookId]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [bookResponse, reviewsResponse] = await Promise.all([
        getBookById(bookId),
        getReviews(bookId, { page: 1, limit: REVIEWS_PER_PAGE }),
      ]);

      if (bookResponse.success && bookResponse.data) {
        setBook(bookResponse.data);
        setError(null);
      } else {
        setError(bookResponse.message || "Book not found.");
      }

      if (reviewsResponse.success && reviewsResponse.data) {
        applyReviewPage(
          reviewsResponse.data.items ?? [],
          reviewsResponse.data.pagination ?? DEFAULT_REVIEW_PAGINATION,
        );
        setReviewsError(null);
      } else {
        setReviews([]);
        setReviewPagination(DEFAULT_REVIEW_PAGINATION);
        setReviewsError(reviewsResponse.message || "Failed to load reviews.");
      }
    } catch {
      setError("An error occurred while fetching the book.");
    } finally {
      setLoading(false);
    }
  }, [applyReviewPage, bookId]);

  useEffect(() => {
    // Loading is meant to show again when the book changes, so the state update
    // before the request is intended.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    const refreshIfNeeded = () => {
      if (typeof window === "undefined") {
        return;
      }

      const shouldRefresh = window.sessionStorage.getItem(
        "refresh-book-detail",
      );

      if (shouldRefresh !== String(bookId)) {
        return;
      }

      window.sessionStorage.removeItem("refresh-book-detail");
      void fetchData();
    };

    refreshIfNeeded();
    window.addEventListener("focus", refreshIfNeeded);
    window.addEventListener("pageshow", refreshIfNeeded);

    return () => {
      window.removeEventListener("focus", refreshIfNeeded);
      window.removeEventListener("pageshow", refreshIfNeeded);
    };
  }, [bookId, fetchData]);

  // A string rather than the array, so a refresh that changes nothing does not
  // restart the effect below and reset its time limit.
  const pendingReviewIds = getPendingReviewIds(reviews);
  // The pending reviews that polling gave up on, if any.
  const [abandonedReviewIds, setAbandonedReviewIds] = useState("");
  const hasStoppedPolling =
    pendingReviewIds !== "" && abandonedReviewIds === pendingReviewIds;

  useEffect(() => {
    if (loading || reviewsError || !pendingReviewIds || hasStoppedPolling) {
      return;
    }

    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const startedAt = Date.now();

    const scheduleNextPoll = () => {
      const elapsed = Date.now() - startedAt;

      if (cancelled) {
        return;
      }

      if (elapsed >= REVIEW_ENRICHMENT_POLL_TIMEOUT_MS) {
        setAbandonedReviewIds(pendingReviewIds);
        return;
      }

      timeoutId = setTimeout(
        () => void poll(),
        elapsed < REVIEW_ENRICHMENT_FAST_POLL_PERIOD_MS
          ? REVIEW_ENRICHMENT_FAST_POLL_INTERVAL_MS
          : REVIEW_ENRICHMENT_SLOW_POLL_INTERVAL_MS,
      );
    };

    const poll = async () => {
      try {
        await refreshFirstReviewPage();
      } catch {
        // Keep trying until the time limit; the reviews already shown stay put.
      }

      scheduleNextPoll();
    };

    scheduleNextPoll();

    return () => {
      cancelled = true;

      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [
    hasStoppedPolling,
    loading,
    pendingReviewIds,
    refreshFirstReviewPage,
    reviewsError,
  ]);

  const handleCheckSummaries = () => {
    setAbandonedReviewIds("");
    // Polling restarts by itself, so a failed request here is tried again.
    void refreshFirstReviewPage().catch(() => {});
  };

  if (loading) {
    return <BookDetailSkeleton />;
  }

  if (error || !book) {
    return (
      <MessagePanel
        title="This book did not load"
        description={error || "It may have been deleted."}
      >
        <Button asChild>
          <Link href="/books">Browse books</Link>
        </Button>
      </MessagePanel>
    );
  }

  const { id, title, author, description, average_rating, review_count } = book;
  const hasRatings = average_rating !== null && review_count > 0;

  const handleDeleted = () => {
    router.push("/books");
    router.refresh();
  };

  const handleLoadMoreReviews = async () => {
    if (!reviewPagination.hasNextPage) {
      return;
    }

    try {
      setLoadingMoreReviews(true);
      const response = await getReviews(bookId, {
        page: reviewPagination.page + 1,
        limit: reviewPagination.limit,
      });

      if (!response.success || !response.data) {
        toast.error(response.message || "Failed to load more reviews.");
        return;
      }

      setReviews((currentReviews) => [
        ...currentReviews,
        ...(response.data.items ?? []),
      ]);
      setReviewPagination(response.data.pagination ?? reviewPagination);
      setReviewsError(null);
    } catch {
      toast.error("Failed to load more reviews.");
    } finally {
      setLoadingMoreReviews(false);
    }
  };

  return (
    <div>
      <Breadcrumb>
        <BreadcrumbList className="flex-nowrap">
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/books" className="py-3">
                Books
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate">{title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <section className="mt-4 grid gap-6 sm:grid-cols-[200px_1fr] sm:gap-10 lg:grid-cols-[280px_1fr]">
        <BookCover
          book={book}
          alt={`Cover of ${title}`}
          sizes="(min-width: 1024px) 280px, 200px"
          className="max-w-40 sm:max-w-none"
        />

        <div className="min-w-0">
          <h1 className="break-words font-serif text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl lg:leading-[1.1]">
            {title}
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">{author}</p>

          {hasRatings ? (
            <a
              href="#reviews"
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-md outline-none hover:underline hover:underline-offset-4 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <RatingStars value={average_rating} className="text-xl" />
              <span className="sr-only">Rated</span>
              <span className="font-semibold">{average_rating.toFixed(1)}</span>
              <span className="text-muted-foreground">
                {review_count} {review_count === 1 ? "review" : "reviews"}
              </span>
            </a>
          ) : (
            <p className="mt-3 flex min-h-11 items-center text-muted-foreground">
              No reviews yet
            </p>
          )}

          <p className="mt-3 max-w-[65ch] whitespace-pre-line break-words leading-7">
            {description || "No description yet."}
          </p>

          <div className="mt-6 flex items-center gap-3">
            <Button asChild size="lg">
              <Link href={`/books/${id}/review`}>Write a review</Link>
            </Button>
            <BookActionsMenu
              book={book}
              onDeleted={handleDeleted}
              className="size-12"
            />
          </div>
        </div>
      </section>

      <section
        id="reviews"
        aria-labelledby="reviews-heading"
        className="mt-14 scroll-mt-24 border-t pt-10"
      >
        <h2 id="reviews-heading" className="font-serif text-2xl font-semibold">
          Reviews
        </h2>

        <div className="mt-6 grid gap-10 lg:grid-cols-[280px_1fr]">
          {hasRatings && (
            <div className="max-w-sm">
              <RatingSummary
                average={average_rating}
                count={review_count}
                distribution={book.rating_distribution}
              />
            </div>
          )}

          <div className={hasRatings ? "min-w-0" : "lg:col-span-2"}>
            {reviewsError ? (
              <MessagePanel
                title="Reviews did not load"
                description={reviewsError}
              >
                <Button variant="outline" onClick={() => void fetchData()}>
                  Try again
                </Button>
              </MessagePanel>
            ) : reviews.length === 0 ? (
              <p className="text-muted-foreground">
                Nobody has reviewed this book. If you have read it, yours can be
                the first.
              </p>
            ) : (
              <ul className="divide-y">
                {reviews.map((review, index) => (
                  <li key={review.id} className="py-8 first:pt-0">
                    <Review
                      review={review}
                      // Only the first page of reviews is polled.
                      isSummaryDelayed={
                        hasStoppedPolling || index >= REVIEWS_PER_PAGE
                      }
                      onCheckSummary={
                        index < REVIEWS_PER_PAGE
                          ? handleCheckSummaries
                          : undefined
                      }
                    />
                  </li>
                ))}
              </ul>
            )}

            {reviewPagination.hasNextPage && !reviewsError && (
              <Button
                type="button"
                variant="outline"
                disabled={loadingMoreReviews}
                onClick={handleLoadMoreReviews}
              >
                {loadingMoreReviews && <Spinner />}
                Show more reviews
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function BookDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading book">
      <Skeleton className="h-5 w-48" />
      <div className="mt-7 grid gap-6 sm:grid-cols-[200px_1fr] sm:gap-10 lg:grid-cols-[280px_1fr]">
        <Skeleton className="aspect-[2/3] max-w-40 rounded-cover sm:max-w-none" />
        <div>
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="mt-4 h-6 w-1/3" />
          <Skeleton className="mt-6 h-6 w-48" />
          <Skeleton className="mt-6 h-20 w-full max-w-[65ch]" />
          <Skeleton className="mt-6 h-12 w-40" />
        </div>
      </div>
    </div>
  );
}
