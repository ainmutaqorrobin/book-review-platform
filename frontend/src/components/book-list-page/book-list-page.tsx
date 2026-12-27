"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import BookList, { BookListSkeleton } from "@/components/common/book-list";
import MessagePanel from "@/components/common/message-panel";
import PageHeader from "@/components/common/page-header";
import PaginationControls from "@/components/common/pagination-controls";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useBooks } from "@/hooks/useBooks";
import { cn } from "@/lib/utils";
import { BookSort } from "@/utils/api/books";

// Fills whole rows at 2, 3 and 6 columns.
const BOOKS_PER_PAGE = 18;
const YOUR_BOOKS_PATH = "/books?scope=mine";
const SORT_OPTIONS: Array<{ value: BookSort; label: string }> = [
  { value: "newest", label: "Newest" },
  { value: "rating", label: "Highest rated" },
  { value: "title", label: "Title A–Z" },
];

function parsePageParam(value: string | null) {
  const parsed = Number.parseInt(value ?? "1", 10);
  return Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
}

function parseSortParam(value: string | null): BookSort {
  return (
    SORT_OPTIONS.find((option) => option.value === value)?.value ?? "newest"
  );
}

export default function BooksListPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const query = searchParams.get("q") ?? "";
  const page = parsePageParam(searchParams.get("page"));
  const scope = searchParams.get("scope") === "mine" ? "mine" : "all";
  const sort = parseSortParam(searchParams.get("sort"));
  const needsSignIn = scope === "mine" && !authLoading && !isAuthenticated;
  const canFetch = scope === "all" || isAuthenticated;

  const { books, pagination, loading, error, refresh } = useBooks({
    autoFetch: canFetch,
    page,
    limit: BOOKS_PER_PAGE,
    query,
    scope,
    sort,
  });

  const updateParams = (
    changes: Record<string, string | null>,
    { resetPage = true } = {},
  ) => {
    const params = new URLSearchParams(searchParams.toString());

    if (resetPage) {
      params.delete("page");
    }

    for (const [key, value] of Object.entries(changes)) {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }

    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;

    if (resetPage) {
      router.replace(url, { scroll: false });
    } else {
      router.push(url);
    }
  };

  const showSkeleton = loading && books.length === 0;
  const { totalItems } = pagination;
  const countText = `${totalItems} ${totalItems === 1 ? "book" : "books"}`;

  const renderContent = () => {
    if (needsSignIn) {
      return (
        <MessagePanel
          title="Log in to see your books"
          description="The books you add are listed here, ready to edit."
        >
          <Button asChild>
            <Link href={`/login?next=${encodeURIComponent(YOUR_BOOKS_PATH)}`}>
              Log in
            </Link>
          </Button>
        </MessagePanel>
      );
    }

    if (showSkeleton) {
      return <BookListSkeleton />;
    }

    if (error) {
      return (
        <MessagePanel title="Books did not load" description={error}>
          <Button onClick={refresh}>Try again</Button>
        </MessagePanel>
      );
    }

    if (books.length === 0) {
      if (query) {
        return (
          <MessagePanel
            title={`No books match "${query}"`}
            description="Check the spelling, or try just the author's last name."
          >
            <Button onClick={() => updateParams({ q: null })}>
              Clear search
            </Button>
          </MessagePanel>
        );
      }

      return (
        <MessagePanel
          title={
            scope === "mine" ? "You have not added a book" : "No books yet"
          }
          description="Add one so other readers can review it."
        >
          <Button asChild>
            <Link href="/create-book">Add book</Link>
          </Button>
        </MessagePanel>
      );
    }

    return (
      <div
        aria-busy={loading}
        className={cn("space-y-10 transition-opacity", loading && "opacity-60")}
      >
        <BookList books={books} onBookDeleted={refresh} />
        <PaginationControls
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          disabled={loading}
          onPageChange={(nextPage) =>
            updateParams(
              { page: nextPage > 1 ? String(nextPage) : null },
              { resetPage: false },
            )
          }
        />
      </div>
    );
  };

  return (
    <section className="space-y-8">
      <PageHeader
        title={scope === "mine" ? "Your books" : "Books"}
        description={
          <p aria-live="polite" className="min-h-6">
            {!needsSignIn &&
              !showSkeleton &&
              !error &&
              (query ? `${countText} matching "${query}"` : countText)}
          </p>
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <ToggleGroup
              type="single"
              variant="outline"
              value={scope}
              aria-label="Which books to show"
              onValueChange={(value) => {
                // Pressing the active option reports "", which changes nothing.
                if (value) {
                  updateParams({ scope: value === "mine" ? "mine" : null });
                }
              }}
            >
              <ToggleGroupItem value="all">All</ToggleGroupItem>
              <ToggleGroupItem value="mine">Yours</ToggleGroupItem>
            </ToggleGroup>

            <Select
              value={sort}
              onValueChange={(value) =>
                updateParams({ sort: value === "newest" ? null : value })
              }
            >
              <SelectTrigger aria-label="Sort books" className="min-w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" align="end">
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      {renderContent()}
    </section>
  );
}
