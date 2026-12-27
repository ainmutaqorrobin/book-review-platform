import Link from "next/link";
import { BookMarked } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BrandLink({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-md px-2 font-serif text-xl font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      <BookMarked className="size-5 text-primary" aria-hidden="true" />
      BookReview
    </Link>
  );
}
