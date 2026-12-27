import { Skeleton } from "@/components/ui/skeleton";
import { Book } from "@/utils/api/books";
import BookCard from "./book-card";

const gridClassName =
  "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 md:gap-y-10 lg:grid-cols-6";

interface BookListProps {
  books: Book[];
  onBookDeleted?: () => void;
}

export default function BookList({ books, onBookDeleted }: BookListProps) {
  return (
    <ul className={gridClassName}>
      {books.map((book) => (
        <li key={book.id}>
          <BookCard book={book} onDeleted={onBookDeleted} />
        </li>
      ))}
    </ul>
  );
}

export function BookListSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading books" className={gridClassName}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <Skeleton className="aspect-[2/3] rounded-cover" />
          <Skeleton className="mt-3 h-5 w-4/5" />
          <Skeleton className="mt-2 h-4 w-3/5" />
          <Skeleton className="mt-2 h-4 w-2/5" />
        </div>
      ))}
    </div>
  );
}
