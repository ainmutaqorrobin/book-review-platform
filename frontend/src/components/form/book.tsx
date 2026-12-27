"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import BookCover from "@/components/common/book-cover";
import MessagePanel from "@/components/common/message-panel";
import PageHeader from "@/components/common/page-header";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { createBook, getBookById, updateBook } from "@/utils/api/books";

type CoverSourceOption = "none" | "url" | "upload";

interface BookFormData {
  title: string;
  author: string;
  description: string;
  cover_image_url: string;
  cover_source: CoverSourceOption;
  cover_file: File | null;
}

interface BookFormProps {
  mode?: "create" | "edit";
  bookId?: number;
}

const EMPTY_VALUES: BookFormData = {
  title: "",
  author: "",
  description: "",
  cover_image_url: "",
  cover_source: "none",
  cover_file: null,
};

const coverSourceOptions: Array<{ value: CoverSourceOption; label: string }> = [
  { value: "none", label: "No image" },
  { value: "url", label: "Link to an image" },
  { value: "upload", label: "Upload an image" },
];

function getCoverSourceOption(
  source: "upload" | "external" | null | undefined,
): CoverSourceOption {
  if (source === "upload") {
    return "upload";
  }

  if (source === "external") {
    return "url";
  }

  return "none";
}

function createBookPayload(data: BookFormData, isEditMode: boolean) {
  const payload = {
    title: data.title,
    author: data.author,
    description: data.description,
  };

  if (data.cover_source === "url") {
    return {
      ...payload,
      cover_image_url: data.cover_image_url.trim(),
    };
  }

  if (data.cover_source === "none") {
    return isEditMode
      ? {
          ...payload,
          cover_image_url: "",
        }
      : payload;
  }

  const formData = new FormData();
  formData.append("title", data.title);
  formData.append("author", data.author);
  formData.append("description", data.description);

  if (data.cover_file) {
    formData.append("cover", data.cover_file);
  }

  return formData;
}

export default function BookForm({ mode = "create", bookId }: BookFormProps) {
  const router = useRouter();
  const isEditMode = mode === "edit" && Boolean(bookId);
  const fallbackHref =
    mode === "edit" && bookId ? `/books/${bookId}` : "/books";
  const { isLoading: authLoading, role, user } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [ownerUserId, setOwnerUserId] = useState<number | null>(null);
  const [loadedBookId, setLoadedBookId] = useState<number | null>(null);
  const [failedBookId, setFailedBookId] = useState<number | null>(null);
  const [existingCoverSource, setExistingCoverSource] = useState<
    "upload" | "external" | null
  >(null);
  const [existingCoverImageUrl, setExistingCoverImageUrl] = useState<
    string | null
  >(null);

  const form = useForm<BookFormData>({
    defaultValues: EMPTY_VALUES,
    mode: "onTouched",
  });

  const {
    clearErrors,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { isSubmitting },
  } = form;

  const selectedCoverSource = watch("cover_source");
  const selectedCoverFile = watch("cover_file");
  const [title, author, coverImageUrl] = watch([
    "title",
    "author",
    "cover_image_url",
  ]);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedCoverFile) {
      setFilePreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedCoverFile);
    setFilePreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedCoverFile]);

  useEffect(() => {
    if (!isEditMode || !bookId) {
      return;
    }

    let isMounted = true;

    const loadBook = async () => {
      const response = await getBookById(bookId);

      if (!isMounted) return;

      if (!response.success || !response.data) {
        setFailedBookId(bookId);
        setFormError(response.message || "Failed to load book.");
        return;
      }

      const coverSource = getCoverSourceOption(
        response.data.cover_image_source,
      );

      setOwnerUserId(response.data.owner_user_id ?? null);
      setExistingCoverSource(response.data.cover_image_source);
      setExistingCoverImageUrl(response.data.cover_image_url ?? null);
      reset({
        title: response.data.title,
        author: response.data.author,
        description: response.data.description ?? "",
        cover_source: coverSource,
        cover_image_url:
          response.data.cover_image_source === "external"
            ? (response.data.cover_image_storage_value ?? "")
            : "",
        cover_file: null,
      });
      setLoadedBookId(bookId);
      setFailedBookId(null);
      setFormError(null);
    };

    void loadBook();

    return () => {
      isMounted = false;
    };
  }, [bookId, isEditMode, reset]);

  const isPageLoading =
    isEditMode && loadedBookId !== bookId && failedBookId !== bookId;

  const canManageBook =
    role === "admin" ||
    (role === "user" && (mode === "create" || ownerUserId === user?.id));

  const onSubmit = async (data: BookFormData) => {
    clearErrors("cover_file");

    const trimmedCoverUrl = data.cover_image_url.trim();
    const isKeepingExistingUploadedCover =
      isEditMode &&
      data.cover_source === "upload" &&
      existingCoverSource === "upload" &&
      !data.cover_file;

    if (data.cover_source === "url" && trimmedCoverUrl.length === 0) {
      setError("cover_image_url", {
        type: "manual",
        message: "Enter the image link, or choose another option.",
      });
      return;
    }

    if (
      data.cover_source === "upload" &&
      !data.cover_file &&
      !isKeepingExistingUploadedCover
    ) {
      setError("cover_file", {
        type: "manual",
        message: "Choose an image to upload.",
      });
      return;
    }

    const payload = isKeepingExistingUploadedCover
      ? {
          title: data.title,
          author: data.author,
          description: data.description,
        }
      : createBookPayload(data, isEditMode);

    const response =
      mode === "edit" && bookId
        ? await updateBook(bookId, payload)
        : await createBook(payload);

    if (!response.success) {
      toast.error(response.message || "Failed to save book.");
      return;
    }

    toast.success(mode === "edit" ? "Changes saved" : "Book added");

    router.replace(mode === "edit" && bookId ? `/books/${bookId}` : "/books");
    router.refresh();
  };

  const hasExistingUpload =
    existingCoverSource === "upload" && Boolean(existingCoverImageUrl);
  const previewUrl = {
    none: null,
    url: coverImageUrl.trim(),
    upload:
      filePreviewUrl ?? (hasExistingUpload ? existingCoverImageUrl : null),
  }[selectedCoverSource];

  if (isPageLoading || authLoading) {
    return (
      <div
        role="status"
        aria-label="Loading book"
        className="mx-auto max-w-2xl space-y-6"
      >
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-11" />
        <Skeleton className="h-11" />
        <Skeleton className="h-36" />
      </div>
    );
  }

  if (!canManageBook || formError) {
    return (
      <MessagePanel
        title={
          mode === "edit" ? "You cannot edit this book" : "You cannot add books"
        }
        description={
          formError ||
          (mode === "edit"
            ? "Only the person who added it, or an administrator, can edit it."
            : "Log in to add a book.")
        }
      >
        <Button asChild>
          <Link href={fallbackHref}>
            {mode === "edit" ? "Back to the book" : "Browse books"}
          </Link>
        </Button>
      </MessagePanel>
    );
  }

  return (
    <section className="mx-auto max-w-2xl">
      <PageHeader title={mode === "edit" ? "Edit book" : "Add book"} />

      <Form {...form}>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8" noValidate>
          <div className="space-y-5">
            <FormField
              control={form.control}
              name="title"
              rules={{
                validate: (value) =>
                  Boolean(value.trim()) || "Enter the title.",
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input {...field} autoComplete="off" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="author"
              rules={{
                validate: (value) =>
                  Boolean(value.trim()) || "Enter the author.",
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Author</FormLabel>
                  <FormControl>
                    <Input {...field} autoComplete="off" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Description
                    <span className="font-normal text-muted-foreground">
                      optional
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Textarea {...field} autoComplete="off" />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <fieldset className="mt-10 border-t pt-8">
            <legend className="float-left mb-4 w-full font-serif text-xl font-semibold">
              Cover
            </legend>

            <div className="clear-both grid gap-6 sm:grid-cols-[1fr_160px]">
              <div className="min-w-0 space-y-5">
                <FormField
                  control={form.control}
                  name="cover_source"
                  render={({ field }) => (
                    <FormItem>
                      <RadioGroup
                        value={field.value}
                        aria-label="Cover image"
                        className="gap-0"
                        onValueChange={(value) => {
                          field.onChange(value);
                          clearErrors(["cover_image_url", "cover_file"]);
                        }}
                      >
                        {coverSourceOptions.map((option) => (
                          <label
                            key={option.value}
                            className="flex min-h-11 cursor-pointer items-center gap-3"
                          >
                            <RadioGroupItem value={option.value} />
                            {option.label}
                          </label>
                        ))}
                      </RadioGroup>
                    </FormItem>
                  )}
                />

                {selectedCoverSource === "url" && (
                  <FormField
                    control={form.control}
                    name="cover_image_url"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Image link</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="url"
                            inputMode="url"
                            autoComplete="off"
                            placeholder="https://example.com/cover.jpg"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {selectedCoverSource === "upload" && (
                  <FormField
                    control={form.control}
                    name="cover_file"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Image file</FormLabel>
                        <FormControl>
                          <Input
                            ref={field.ref}
                            name={field.name}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onBlur={field.onBlur}
                            onChange={(event) => {
                              field.onChange(event.target.files?.[0] ?? null);
                              clearErrors("cover_file");
                            }}
                          />
                        </FormControl>
                        <FormDescription>
                          JPEG, PNG or WebP, up to 5 MB.
                          {hasExistingUpload &&
                            !selectedCoverFile &&
                            " The current image stays unless you choose a new one."}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {selectedCoverSource === "none" && (
                  <p className="text-sm text-muted-foreground">
                    {existingCoverImageUrl
                      ? "Saving removes the current image. A cover is made from the title and author instead."
                      : "A cover is made from the title and author."}
                  </p>
                )}
              </div>

              <div className="order-first w-32 sm:order-none sm:w-40">
                <BookCover
                  book={{
                    id: bookId,
                    title,
                    author,
                    cover_image_url: previewUrl,
                  }}
                  alt="Cover preview"
                  sizes="160px"
                />
              </div>
            </div>
          </fieldset>

          <div className="mt-10 flex flex-wrap gap-3">
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting && <Spinner />}
              {mode === "edit" ? "Save changes" : "Add book"}
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href={fallbackHref}>Cancel</Link>
            </Button>
          </div>
        </form>
      </Form>
    </section>
  );
}
