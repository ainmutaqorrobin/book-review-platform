import { Suspense } from "react";
import { Metadata } from "next";
import BooksListPage from "@/components/book-list-page/book-list-page";
import { BookListSkeleton } from "@/components/common/book-list";
import PageHeader from "@/components/common/page-header";

export const metadata: Metadata = { title: "Books" };

function BooksPageFallback() {
  return (
    <section className="space-y-8">
      <PageHeader title="Books" description={<p className="min-h-6" />} />
      <BookListSkeleton />
    </section>
  );
}

export default function BooksPage() {
  return (
    <Suspense fallback={<BooksPageFallback />}>
      <BooksListPage />
    </Suspense>
  );
}
