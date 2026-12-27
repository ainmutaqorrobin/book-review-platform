"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";

const SEARCH_DELAY_MS = 300;
const BOOKS_PATH = "/books";

/**
 * The only search box in the app. It filters live on the books page and
 * navigates there on submit from everywhere else.
 */
export default function HeaderSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isBooksPage = pathname === BOOKS_PATH;
  const urlQuery = isBooksPage ? (searchParams.get("q") ?? "") : "";
  const [value, setValue] = useState(urlQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const [appliedQuery, setAppliedQuery] = useState(urlQuery);
  const [seenUrlQuery, setSeenUrlQuery] = useState(urlQuery);
  const [isFocused, setIsFocused] = useState(false);

  // Follow URL changes made elsewhere (links, back button), but never replace
  // the text while someone is typing.
  if (urlQuery !== seenUrlQuery) {
    setSeenUrlQuery(urlQuery);

    if (!isFocused) {
      setAppliedQuery(urlQuery);
      setValue(urlQuery);
    }
  }

  const applyQuery = useCallback(
    (nextValue: string) => {
      const query = nextValue.trim();
      const params = new URLSearchParams(
        isBooksPage ? searchParams.toString() : "",
      );

      if (query) {
        params.set("q", query);
      } else {
        params.delete("q");
      }

      params.delete("page");
      setAppliedQuery(query);

      const queryString = params.toString();
      const url = queryString ? `${BOOKS_PATH}?${queryString}` : BOOKS_PATH;

      if (isBooksPage) {
        router.replace(url, { scroll: false });
      } else {
        router.push(url);
      }
    },
    [isBooksPage, router, searchParams],
  );

  useEffect(() => {
    if (!isBooksPage || value.trim() === appliedQuery) {
      return;
    }

    const timeoutId = setTimeout(() => applyQuery(value), SEARCH_DELAY_MS);

    return () => clearTimeout(timeoutId);
  }, [applyQuery, appliedQuery, isBooksPage, value]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (value.trim() !== appliedQuery || !isBooksPage) {
      applyQuery(value);
    }
  };

  const handleClear = () => {
    setValue("");
    inputRef.current?.focus();
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={inputRef}
        type="text"
        enterKeyHint="search"
        name="q"
        value={value}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by title or author"
        aria-label="Search books"
        autoComplete="off"
        className="pl-10 pr-11"
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="absolute right-0 top-0 flex size-11 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </form>
  );
}
