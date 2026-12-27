"use client";

import Link from "next/link";
import BookList, { BookListSkeleton } from "@/components/common/book-list";
import MessagePanel from "@/components/common/message-panel";
import { Button } from "@/components/ui/button";
import { useBooks } from "@/hooks/useBooks";

const RECENT_BOOKS_COUNT = 6;

export default function RecentBooks() {
  const { books, loading, error, refresh } = useBooks({
    limit: RECENT_BOOKS_COUNT,
  });

  if (error) {
    return (
      <MessagePanel title="Books did not load" description={error}>
        <Button onClick={refresh}>Try again</Button>
      </MessagePanel>
    );
  }

  if (!loading && books.length === 0) {
    return (
      <MessagePanel
        title="No books yet"
        description="Add one so other readers can review it."
      >
        <Button asChild>
          <Link href="/create-book">Add book</Link>
        </Button>
      </MessagePanel>
    );
  }

  return (
    <section aria-labelledby="recent-heading">
      <div className="flex items-center justify-between gap-4">
        <h2 id="recent-heading" className="font-serif text-2xl font-semibold">
          Recently added
        </h2>
        <Button asChild variant="ghost" className="-mr-4">
          <Link href="/books">See all books</Link>
        </Button>
      </div>
      <div className="mt-5">
        {loading ? (
          <BookListSkeleton count={RECENT_BOOKS_COUNT} />
        ) : (
          <BookList books={books} />
        )}
      </div>
    </section>
  );
}
