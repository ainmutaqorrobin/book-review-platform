import Link from "next/link";
import BookShelf from "@/components/home/book-shelf";
import RecentBooks from "@/components/home/recent-books";
import SummaryExample from "@/components/home/summary-example";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="space-y-14">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:pt-4">
        <h1 className="max-w-[18ch] font-serif text-4xl font-semibold leading-[1.1] sm:text-5xl lg:text-6xl">
          Find your next book. Review your last one.
        </h1>
        <Button asChild size="lg" className="self-start lg:self-auto">
          <Link href="/books">Browse books</Link>
        </Button>
      </div>
      <BookShelf />
      <RecentBooks />
      <SummaryExample />
    </div>
  );
}
