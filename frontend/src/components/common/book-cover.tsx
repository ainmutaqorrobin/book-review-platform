"use client";

import Image from "next/image";
import { useState } from "react";
import { shouldBypassImageOptimization } from "@/lib/image";
import { cn } from "@/lib/utils";

const GROUND_CLASS_NAMES = [
  "bg-cover-1",
  "bg-cover-2",
  "bg-cover-3",
  "bg-cover-4",
  "bg-cover-5",
  "bg-cover-6",
];

interface BookCoverProps {
  book: {
    id?: number;
    title: string;
    author: string;
    cover_image_url?: string | null;
  };
  /** Leave empty when the title is already written next to the cover. */
  alt?: string;
  sizes: string;
  className?: string;
}

function isRenderableSource(src?: string | null): src is string {
  if (!src) {
    return false;
  }

  try {
    return ["http:", "https:", "blob:"].includes(new URL(src).protocol);
  } catch {
    return false;
  }
}

/**
 * Shows the cover image over a generated cover. The generated one is what
 * people see while the image loads, and when it is missing or broken.
 */
export default function BookCover({
  book,
  alt = "",
  sizes,
  className,
}: BookCoverProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const source = book.cover_image_url;
  const showImage = isRenderableSource(source) && source !== failedSource;

  return (
    <div
      className={cn(
        "@container relative aspect-[2/3] w-full overflow-hidden rounded-cover text-white shadow-cover",
        GROUND_CLASS_NAMES[(book.id ?? 0) % GROUND_CLASS_NAMES.length],
        className,
      )}
      {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
    >
      <div className="absolute inset-y-0 left-0 w-[6%] bg-black/20" />
      <div className="flex h-full flex-col justify-between py-[12cqw] pl-[15cqw] pr-[9cqw]">
        <p className="line-clamp-5 hyphens-auto break-words font-serif text-[11cqw] font-semibold leading-[1.15]">
          {book.title || "Book title"}
        </p>
        <p className="line-clamp-2 break-words text-[7.5cqw] leading-tight">
          {book.author || "Author"}
        </p>
      </div>
      {showImage && (
        <Image
          src={source}
          alt=""
          fill
          sizes={sizes}
          className="object-cover"
          unoptimized={shouldBypassImageOptimization(source)}
          onError={() => setFailedSource(source)}
        />
      )}
    </div>
  );
}
