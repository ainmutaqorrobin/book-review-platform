import pool from "../config/db";
import { Book } from "./type";
import {
  createPaginationMeta,
  getPaginationOffset,
  PaginatedData,
} from "../utils/pagination";

export const BOOK_SORT_OPTIONS = ["newest", "rating", "title"] as const;

export type BookSort = (typeof BOOK_SORT_OPTIONS)[number];

export const DEFAULT_BOOK_SORT: BookSort = "newest";

// ORDER BY cannot be parameterised, so only these fixed clauses reach the SQL.
const BOOK_SORT_CLAUSES: Record<BookSort, string> = {
  newest: "b.created_at DESC, b.id DESC",
  rating:
    "r.average_rating DESC NULLS LAST, r.review_count DESC, b.created_at DESC, b.id DESC",
  title: "LOWER(b.title) ASC, b.id ASC",
};

interface GetAllBooksOptions {
  page: number;
  limit: number;
  query?: string;
  ownerUserId?: number;
  sort?: BookSort;
}

export const getAllBooks = async ({
  page,
  limit,
  query,
  ownerUserId,
  sort = DEFAULT_BOOK_SORT,
}: GetAllBooksOptions): Promise<PaginatedData<Record<string, unknown>>> => {
  const trimmedQuery = query?.trim();
  const filters: string[] = [];
  const params: Array<string | number> = [];

  if (trimmedQuery) {
    params.push(`%${trimmedQuery}%`);
    const queryPosition = params.length;
    filters.push(
      `(title ILIKE $${queryPosition} OR author ILIKE $${queryPosition} OR description ILIKE $${queryPosition})`,
    );
  }

  if (typeof ownerUserId === "number") {
    params.push(ownerUserId);
    filters.push(`owner_user_id = $${params.length}`);
  }

  const whereClause =
    filters.length > 0 ? `WHERE ${filters.join(" AND ")}` : "";
  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM books ${whereClause}`,
    params,
  );
  const totalItems = countResult.rows[0]?.total ?? 0;
  const pagination = createPaginationMeta(page, limit, totalItems);
  const limitPosition = params.length + 1;
  const offsetPosition = params.length + 2;

  const result = await pool.query(
    `SELECT b.*, r.average_rating, r.review_count
     FROM books b
     LEFT JOIN LATERAL (
       SELECT
         ROUND(AVG(rating), 2)::float8 AS average_rating,
         COUNT(*)::int AS review_count
       FROM reviews
       WHERE book_id = b.id
     ) r ON true
     ${whereClause}
     ORDER BY ${BOOK_SORT_CLAUSES[sort]}
     LIMIT $${limitPosition} OFFSET $${offsetPosition}`,
    [...params, pagination.limit, getPaginationOffset(pagination)],
  );

  return {
    items: result.rows,
    pagination,
  };
};

export const getBookById = async (id: number) => {
  const result = await pool.query("SELECT * FROM books WHERE id = $1", [id]);
  return result.rows[0];
};

export const getBookWithRatings = async (id: number) => {
  const result = await pool.query(
    `SELECT
       b.*,
       r.average_rating,
       r.review_count,
       r.rating_distribution
     FROM books b
     LEFT JOIN LATERAL (
       SELECT
         ROUND(AVG(rating), 2)::float8 AS average_rating,
         COUNT(*)::int AS review_count,
         json_build_object(
           '1', COUNT(*) FILTER (WHERE rating = 1),
           '2', COUNT(*) FILTER (WHERE rating = 2),
           '3', COUNT(*) FILTER (WHERE rating = 3),
           '4', COUNT(*) FILTER (WHERE rating = 4),
           '5', COUNT(*) FILTER (WHERE rating = 5)
         ) AS rating_distribution
       FROM reviews
       WHERE book_id = b.id
     ) r ON true
     WHERE b.id = $1`,
    [id],
  );
  return result.rows[0];
};

export const createBook = async (data: Book) => {
  const result = await pool.query(
    `INSERT INTO books (title, author, description, cover_image_url, owner_user_id)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [
      data.title,
      data.author,
      data.description ?? null,
      data.cover_image_url ?? null,
      data.owner_user_id ?? null,
    ],
  );
  return result.rows[0];
};

export const updateBook = async (id: number, data: Partial<Book>) => {
  const updates: string[] = [];
  const values: Array<number | string | null> = [];

  const pushUpdate = (column: keyof Book, value: Book[keyof Book]) => {
    if (value === undefined) {
      return;
    }

    values.push(value ?? null);
    updates.push(`${column} = $${values.length}`);
  };

  pushUpdate("title", data.title);
  pushUpdate("author", data.author);
  pushUpdate("description", data.description);
  pushUpdate("cover_image_url", data.cover_image_url);

  if (updates.length === 0) {
    return getBookById(id);
  }

  values.push(id);

  const result = await pool.query(
    `UPDATE books
     SET ${updates.join(", ")}
     WHERE id = $${values.length}
     RETURNING *`,
    values,
  );

  return result.rows[0];
};

export const deleteBook = async (id: number) => {
  const result = await pool.query(
    "DELETE FROM books WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
};
