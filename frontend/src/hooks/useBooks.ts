"use client";

import { useEffect, useState } from "react";
import { PaginationMeta } from "@/lib/fetcher";
import { Book, BookSort, getBooks } from "@/utils/api/books";

interface UseBooksOptions {
  page?: number;
  limit?: number;
  query?: string;
  scope?: "all" | "mine";
  sort?: BookSort;
  autoFetch?: boolean;
}

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 9,
  totalItems: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
};

export function useBooks({
  page = 1,
  limit = 9,
  query = "",
  scope = "all",
  sort = "newest",
  autoFetch = true,
}: UseBooksOptions = {}) {
  const [books, setBooks] = useState<Book[]>([]);
  const [pagination, setPagination] =
    useState<PaginationMeta>(DEFAULT_PAGINATION);
  const [error, setError] = useState<string | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);
  // Loading is derived from this, so it is already true on the first paint and
  // as soon as any option changes.
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const trimmedQuery = query.trim();
  const requestKey = JSON.stringify([
    page,
    limit,
    trimmedQuery,
    scope,
    sort,
    refreshCount,
  ]);

  useEffect(() => {
    if (!autoFetch) {
      return;
    }

    // Search fires quickly, so an older response can arrive after a newer one.
    let isStale = false;

    void getBooks({
      page,
      limit,
      query: trimmedQuery || undefined,
      scope,
      sort,
    }).then((response) => {
      if (isStale) {
        return;
      }

      if (response.success && response.data) {
        setBooks(response.data.items ?? []);
        setPagination(response.data.pagination ?? DEFAULT_PAGINATION);
        setError(null);
      } else {
        setBooks([]);
        setPagination({ ...DEFAULT_PAGINATION, page, limit });
        setError(response.message || "Failed to load books.");
      }

      setLoadedKey(requestKey);
    });

    return () => {
      isStale = true;
    };
  }, [autoFetch, limit, page, requestKey, scope, sort, trimmedQuery]);

  const refresh = () => setRefreshCount((count) => count + 1);

  return {
    books,
    pagination,
    loading: loadedKey !== requestKey,
    error,
    refresh,
  };
}
