"use client";

import { Ref, useState } from "react";
import { Star } from "lucide-react";
import { RadioGroup } from "radix-ui";
import { cn } from "@/lib/utils";

const RATING_LABELS: Record<number, string> = {
  1: "Did not like it",
  2: "It was OK",
  3: "Liked it",
  4: "Really liked it",
  5: "Loved it",
};
const RATINGS = [1, 2, 3, 4, 5];

interface RatingInputProps {
  value: number;
  onChange: (value: number) => void;
  onBlur?: () => void;
  /** Attached to the first star so form errors can move focus here. */
  ref?: Ref<HTMLButtonElement>;
  id?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

export default function RatingInput({
  value,
  onChange,
  onBlur,
  ref,
  ...props
}: RatingInputProps) {
  const [hoveredValue, setHoveredValue] = useState(0);
  const shownValue = hoveredValue || value;

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <RadioGroup.Root
        value={value ? String(value) : ""}
        onValueChange={(nextValue) => onChange(Number(nextValue))}
        onBlur={onBlur}
        onPointerLeave={() => setHoveredValue(0)}
        orientation="horizontal"
        className="-ml-2 flex"
        {...props}
      >
        {RATINGS.map((rating) => (
          <RadioGroup.Item
            key={rating}
            ref={rating === 1 ? ref : undefined}
            value={String(rating)}
            aria-label={`${rating} of 5, ${RATING_LABELS[rating]}`}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") {
                setHoveredValue(rating);
              }
            }}
            className="flex size-12 cursor-pointer items-center justify-center rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <Star
              aria-hidden="true"
              strokeWidth={1.5}
              className={cn(
                "size-8 transition-colors",
                rating <= shownValue
                  ? "fill-rating text-rating"
                  : "fill-transparent text-input",
              )}
            />
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      <span aria-hidden="true" className="text-sm font-medium">
        {shownValue
          ? `${shownValue}/5 ${RATING_LABELS[shownValue]}`
          : "Tap a star"}
      </span>
    </div>
  );
}
