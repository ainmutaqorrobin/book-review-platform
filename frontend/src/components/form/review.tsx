"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import BookCover from "@/components/common/book-cover";
import PageHeader from "@/components/common/page-header";
import RatingInput from "@/components/common/rating-input";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { Book, getBookById } from "@/utils/api/books";
import { CreateReviewPayload, createReview } from "@/utils/api/reviews";

interface ReviewFormProps {
  bookId: string;
}

export default function ReviewForm({ bookId }: ReviewFormProps) {
  const router = useRouter();
  const { isLoading: authLoading, user } = useAuth();
  const [book, setBook] = useState<Book | null>(null);

  const form = useForm<CreateReviewPayload>({
    defaultValues: { reviewer_name: "", text: "", rating: 0 },
    mode: "onTouched",
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    let isMounted = true;

    // The book is only context here, so the form still works without it.
    void getBookById(Number(bookId)).then((response) => {
      if (isMounted && response.success) {
        setBook(response.data);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [bookId]);

  const onSubmit = async (data: CreateReviewPayload) => {
    const response = await createReview(
      { ...data, reviewer_name: user?.name ?? data.reviewer_name },
      bookId,
    );

    if (!response.success) {
      toast.error(response.message || "Your review was not posted. Try again.");
      return;
    }

    window.sessionStorage.setItem("refresh-book-detail", bookId);
    toast.success("Review posted");
    router.replace(`/books/${bookId}`);
    router.refresh();
  };

  return (
    <section className="mx-auto max-w-xl">
      <PageHeader title="Write a review" />

      <div className="mt-6 flex items-center gap-4">
        {book ? (
          <>
            <BookCover book={book} sizes="64px" className="w-16 shrink-0" />
            <div className="min-w-0">
              <p className="line-clamp-2 font-serif text-lg font-semibold leading-snug">
                {book.title}
              </p>
              <p className="text-muted-foreground">{book.author}</p>
            </div>
          </>
        ) : (
          <>
            <Skeleton className="h-24 w-16 rounded-cover" />
            <Skeleton className="h-6 w-48" />
          </>
        )}
      </div>

      <Form {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 space-y-7"
          noValidate
        >
          <FormField
            control={form.control}
            name="rating"
            rules={{ min: { value: 1, message: "Choose a rating." } }}
            render={({ field }) => (
              <FormItem>
                <span id="rating-label" className="text-sm font-medium">
                  Your rating
                </span>
                <FormControl>
                  <RatingInput
                    ref={field.ref}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-labelledby="rating-label"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="text"
            rules={{
              validate: (value) =>
                Boolean(value.trim()) || "Write a few words about the book.",
            }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Your review</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="What worked, what did not, and who would enjoy it?"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {!authLoading &&
            (user ? (
              <p className="text-muted-foreground">
                Reviewing as{" "}
                <span className="font-medium text-foreground">{user.name}</span>
              </p>
            ) : (
              <FormField
                control={form.control}
                name="reviewer_name"
                rules={{
                  validate: (value) =>
                    Boolean(value.trim()) || "Enter your name.",
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your name</FormLabel>
                    <FormControl>
                      <Input {...field} autoComplete="name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}

          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting || authLoading}
            >
              {isSubmitting && <Spinner />}
              Post review
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href={`/books/${bookId}`}>Cancel</Link>
            </Button>
          </div>
        </form>
      </Form>
    </section>
  );
}
