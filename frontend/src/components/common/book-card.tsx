import Link from "next/link";
import { Book } from "@/utils/api/books";
import BookActionsMenu from "./book-actions-menu";
import BookCover from "./book-cover";
import { CompactRating } from "./rating-stars";

interface BookCardProps {
  book: Book;
  /** When set, people who manage the book also get the actions menu. */
  onDeleted?: () => void;
}

export default function BookCard({ book, onDeleted }: BookCardProps) {
  return (
    <article className="group relative">
      <BookCover
        book={book}
        sizes="(min-width: 1280px) 190px, (min-width: 1024px) 16vw, (min-width: 768px) 30vw, 45vw"
        className="transition-transform duration-200 group-hover:-translate-y-1"
      />

      <div className="mt-3 flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-serif text-base font-semibold leading-snug">
            {/* The stretched pseudo-element makes the whole card one target. */}
            <Link
              href={`/books/${book.id}`}
              className="outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-[3px] focus-visible:after:ring-ring focus-visible:after:ring-offset-4 focus-visible:after:ring-offset-background group-hover:underline group-hover:underline-offset-4"
            >
              {book.title}
            </Link>
          </h3>
          <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
            {book.author}
          </p>
          <div className="mt-1">
            <CompactRating
              average={book.average_rating}
              count={book.review_count}
            />
          </div>
        </div>

        {onDeleted && (
          <BookActionsMenu
            book={book}
            onDeleted={onDeleted}
            variant="ghost"
            className="relative z-10 -mr-3 -mt-2.5"
          />
        )}
      </div>
    </article>
  );
}
