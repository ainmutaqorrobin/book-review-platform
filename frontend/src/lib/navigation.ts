const DEFAULT_NEXT_PATH = "/books";
// Only used to resolve relative values. It never appears in the result.
const PLACEHOLDER_ORIGIN = "http://internal.invalid";

/**
 * Returns the path to open after login. `next` comes from the URL, so anything
 * that would leave this site falls back to the default.
 */
export function getSafeNextPath(next: string | string[] | undefined) {
  if (typeof next !== "string" || !next.startsWith("/")) {
    return DEFAULT_NEXT_PATH;
  }

  try {
    const url = new URL(next, PLACEHOLDER_ORIGIN);
    const path = `${url.pathname}${url.search}${url.hash}`;

    // "/.//example.com" normalises to "//example.com", which is external.
    if (url.origin !== PLACEHOLDER_ORIGIN || path.startsWith("//")) {
      return DEFAULT_NEXT_PATH;
    }

    return path;
  } catch {
    return DEFAULT_NEXT_PATH;
  }
}
