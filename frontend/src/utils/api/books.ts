import { ApiResponse, fetcher, PaginatedData } from "@/lib/fetcher";

export type CoverImageSource = "upload" | "external" | null;

export interface Book {
  id: number;
  title: string;
  author: string;
  description?: string;
  cover_image_url?: string | null;
  cover_image_storage_value?: string | null;
  cover_image_source?: CoverImageSource;
  owner_user_id?: number | null;
  created_at?: string;
  average_rating?: number | null;
  review_count?: number;
}

export type RatingDistribution = Record<1 | 2 | 3 | 4 | 5, number>;

export interface BookDetail {
  id: number;
  title: string;
  author: string;
  description: string;
  cover_image_url: string | null;
  cover_image_storage_value: string | null;
  cover_image_source: CoverImageSource;
  owner_user_id: number | null;
  created_at: string;
  average_rating: number | null;
  review_count: number;
  rating_distribution: RatingDistribution;
}

export interface BookMutationData {
  title: string;
  author: string;
  description?: string;
  cover_image_url?: string | null;
}

export type BookMutationPayload = BookMutationData | FormData;

export type ReviewEnrichmentStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

export interface Review {
  id: number;
  book_id: number;
  reviewer_name: string;
  text: string;
  rating: number;
  summary?: string | null;
  sentiment_score?: number | null;
  tags?: string[] | null;
  ai_enrichment_status: ReviewEnrichmentStatus;
  ai_enrichment_started_at?: string | null;
  ai_enrichment_completed_at?: string | null;
  created_at: string;
}

// For getBooks (list of books only)
export type BookSort = "newest" | "rating" | "title";

export interface BooksQueryParams {
  page?: number;
  limit?: number;
  query?: string;
  scope?: "all" | "mine";
  sort?: BookSort;
}

export type BooksListResponse = ApiResponse<PaginatedData<Book>>;
export type BookDetailResponse = ApiResponse<BookDetail>;
// For search (books + reviews)
export interface SearchData {
  books: Book[];
  reviews: Review[];
}

export type SearchResponse = ApiResponse<SearchData>;

// Get all books
export async function getBooks(
  params: BooksQueryParams = {},
): Promise<BooksListResponse> {
  return fetcher<PaginatedData<Book>>("/books", {
    params: {
      ...(params.page ? { page: params.page } : {}),
      ...(params.limit ? { limit: params.limit } : {}),
      ...(params.query ? { query: params.query } : {}),
      ...(params.scope && params.scope !== "all"
        ? { scope: params.scope }
        : {}),
      ...(params.sort && params.sort !== "newest" ? { sort: params.sort } : {}),
    },
  });
}

// Get one book
export async function getBookById(id: number): Promise<BookDetailResponse> {
  return fetcher<BookDetail>(`/books/${id}`);
}

// Create book
export async function createBook(book: BookMutationPayload) {
  return fetcher<Book>("/books", {
    method: "POST",
    data: book,
  });
}

// Update book
export async function updateBook(id: number, book: BookMutationPayload) {
  return fetcher<Book>(`/books/${id}`, {
    method: "PUT",
    data: book,
  });
}

// Delete book
export async function deleteBook(id: number) {
  return fetcher<null>(`/books/${id}`, { method: "DELETE" });
}

// Search book
export async function searchBooks(query: string): Promise<SearchResponse> {
  return fetcher<SearchData>("/search", {
    params: { query },
  });
}
