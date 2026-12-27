import Review from "@/components/common/review";

const EXAMPLE_REVIEW = {
  reviewer_name: "Example reader",
  text: "The first half is wonderful: short chapters, clear ideas, and stories I kept retelling at dinner. It repeats itself after that, and the last two chapters could have been a page each. I would still hand it to anyone who thinks they are bad at building habits.",
  rating: 4,
  created_at: "2026-01-12T00:00:00Z",
  summary: "Strong, practical first half that becomes repetitive near the end.",
  tags: ["habits", "practical", "repetitive ending"],
  ai_enrichment_status: "completed" as const,
};

export default function SummaryExample() {
  return (
    <section
      aria-labelledby="summary-heading"
      className="grid gap-8 border-t pt-12 lg:grid-cols-[1fr_1.4fr] lg:gap-16"
    >
      <div>
        <h2 id="summary-heading" className="font-serif text-2xl font-semibold">
          Long review? Read the short version.
        </h2>
        <p className="mt-3 max-w-[50ch] leading-7 text-muted-foreground">
          AI adds a one-line summary and topics under each review. What the
          reader wrote always comes first, unchanged.
        </p>
      </div>
      <div className="rounded-lg border bg-card p-5 sm:p-6">
        <Review review={EXAMPLE_REVIEW} />
      </div>
    </section>
  );
}
