"use client";

import Link from "next/link";
import BookCover from "@/components/common/book-cover";
import { CompactRating } from "@/components/common/rating-stars";
import { Skeleton } from "@/components/ui/skeleton";
import { useBooks } from "@/hooks/useBooks";
import { cn } from "@/lib/utils";

const SHELF_SIZE = 7;
// Uneven heights, like real books standing side by side.
const HEIGHT_CLASS_NAMES = [
  "w-[88%]",
  "w-full",
  "w-[80%]",
  "w-[94%]",
  "w-[84%]",
  "w-full",
  "w-[90%]",
];

const itemClassName = "w-32 shrink-0 snap-start sm:w-36 lg:w-auto lg:shrink";
const standClassName =
  "flex aspect-[2/3] items-end justify-center border-b-[6px] border-primary px-2";

/** The highest-rated books, standing on a shelf. */
export default function BookShelf() {
  const { books, loading, error } = useBooks({
    sort: "rating",
    limit: SHELF_SIZE,
  });

  if (error || (!loading && books.length === 0)) {
    return null;
  }

  return (
    <section aria-labelledby="top-rated-heading">
      <h2 id="top-rated-heading" className="font-serif text-2xl font-semibold">
        Top rated
      </h2>

      <ul className="-mx-4 mt-5 flex snap-x scroll-px-4 overflow-x-auto px-4 pb-2 pt-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0">
        {loading
          ? HEIGHT_CLASS_NAMES.map((widthClassName, index) => (
              <li key={index} className={itemClassName}>
                <div className={standClassName}>
                  <Skeleton
                    className={cn(
                      "aspect-[2/3] rounded-b-none rounded-t-cover",
                      widthClassName,
                    )}
                  />
                </div>
                <Skeleton className="mx-2 mt-3 h-10" />
              </li>
            ))
          : books.map((book, index) => (
              <li key={book.id} className={cn(itemClassName, "group relative")}>
                <div className={standClassName}>
                  <BookCover
                    book={book}
                    sizes="180px"
                    className={cn(
                      "rounded-b-none transition-transform duration-200 group-hover:-translate-y-1.5",
                      HEIGHT_CLASS_NAMES[index % HEIGHT_CLASS_NAMES.length],
                    )}
                  />
                </div>
                <div className="px-2">
                  <h3 className="mt-3 line-clamp-2 font-serif text-sm font-semibold leading-snug">
                    <Link
                      href={`/books/${book.id}`}
                      className="outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-[3px] focus-visible:after:ring-inset focus-visible:after:ring-ring group-hover:underline group-hover:underline-offset-4"
                    >
                      {book.title}
                    </Link>
                  </h3>
                  <div className="mt-1">
                    <CompactRating
                      average={book.average_rating}
                      count={book.review_count}
                    />
                  </div>
                </div>
              </li>
            ))}
      </ul>
    </section>
  );
}
