"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Review } from "@/utils/api/books";

type AiSummaryProps = Pick<
  Review,
  "summary" | "tags" | "ai_enrichment_status"
> & {
  /** The page is no longer checking whether a pending summary is ready. */
  isDelayed?: boolean;
  onCheckAgain?: () => void;
};

const WORD_STEP_MS = 45;
// Long summaries reveal faster per word, so none takes longer than this.
const WORDS_TOTAL_MS = 900;
const TAG_STEP_MS = 80;
const RESIZE_MS = 350;

function delay(ms: number): CSSProperties {
  return { animationDelay: `${Math.round(ms)}ms` };
}

/**
 * The AI summary and topics under a review. If the summary arrives while the
 * page is open, it is revealed once the reader can see it. Summaries that were
 * ready when the page loaded appear without animation.
 */
export default function AiSummary({
  summary,
  tags,
  ai_enrichment_status,
  isDelayed = false,
  onCheckAgain,
}: AiSummaryProps) {
  const status = ai_enrichment_status ?? "completed";
  const isPending = status === "pending" || status === "processing";

  const containerRef = useRef<HTMLDivElement>(null);
  const pendingHeightRef = useRef<number | null>(null);
  const [wasPending, setWasPending] = useState(isPending);
  const [isInView, setIsInView] = useState(false);

  if (isPending && !wasPending) {
    setWasPending(true);
  }

  const hasArrived = wasPending && !isPending;
  const showPending = isPending || (hasArrived && !isInView);
  const animate = hasArrived && isInView;

  useEffect(() => {
    const container = containerRef.current;

    if (!container || !hasArrived) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      // Ignore the strip at the bottom edge, where the reveal is easy to miss.
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(container);

    return () => observer.disconnect();
  }, [hasArrived]);

  // Grow from the placeholder's height so the reviews below slide, not jump.
  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    if (showPending) {
      pendingHeightRef.current = container.offsetHeight;
      return;
    }

    const from = pendingHeightRef.current;
    pendingHeightRef.current = null;

    if (
      from === null ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    container.animate(
      [
        { height: `${from}px`, overflow: "clip" },
        { height: `${container.offsetHeight}px`, overflow: "clip" },
      ],
      { duration: RESIZE_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [showPending]);

  const words = summary?.split(/\s+/).filter(Boolean) ?? [];
  const wordStep = Math.min(WORD_STEP_MS, WORDS_TOTAL_MS / (words.length || 1));
  const wordsEnd = words.length * wordStep;

  return (
    <>
      {wasPending && (
        <p role="status" className="sr-only">
          {status === "completed" && "AI summary ready."}
          {status === "failed" &&
            "The AI summary could not be written. The review is saved."}
          {isPending &&
            isDelayed &&
            "The AI summary is taking longer than usual."}
        </p>
      )}

      <div ref={containerRef}>
        {isPending && isDelayed && (
          <div className="flex flex-wrap items-center gap-x-3 pt-3 text-sm text-muted-foreground">
            <p>The AI summary is taking longer than usual.</p>
            {onCheckAgain && (
              <Button type="button" variant="outline" onClick={onCheckAgain}>
                Check again
              </Button>
            )}
          </div>
        )}

        {showPending && !(isPending && isDelayed) && (
          <div className="max-w-[70ch] pt-3">
            <div className="border-l-2 border-primary/40 pl-3 text-sm leading-6">
              <p className="summary-shimmer-text w-fit font-medium">
                Writing an AI summary…
              </p>
              <div aria-hidden className="flex h-6 items-center">
                <div className="summary-shimmer-bar h-2.5 w-3/4 rounded-full" />
              </div>
            </div>
          </div>
        )}

        {!showPending && status === "completed" && summary && (
          <div className="max-w-[70ch] pt-3">
            <p
              className={cn(
                "border-l-2 pl-3 text-sm leading-6 text-muted-foreground",
                animate && "summary-arrived rounded-r-md",
              )}
            >
              <span className="font-medium text-foreground">AI summary:</span>{" "}
              {animate
                ? words.map((word, index) => (
                    <span
                      key={index}
                      className="summary-word"
                      style={delay(index * wordStep)}
                    >
                      {word}{" "}
                    </span>
                  ))
                : summary}
            </p>
          </div>
        )}

        {!showPending && status === "failed" && (
          <div className="max-w-[70ch] pt-3">
            <p
              className={cn(
                "text-sm leading-6 text-muted-foreground",
                animate && "summary-failed rounded-r-md border-l-2 pl-3",
              )}
            >
              {animate
                ? "The AI summary could not be written. The review itself is saved."
                : "The AI summary is not available for this review."}
            </p>
          </div>
        )}

        {!showPending && status === "completed" && tags && tags.length > 0 && (
          <ul aria-label="Topics" className="flex flex-wrap gap-2 pt-3">
            {tags.map((tag, index) => (
              <li
                key={`${tag}-${index}`}
                className={cn(animate && "summary-tag")}
                style={
                  animate ? delay(wordsEnd + index * TAG_STEP_MS) : undefined
                }
              >
                <Badge variant="secondary">{tag}</Badge>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
