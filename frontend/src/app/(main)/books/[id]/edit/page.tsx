import { Metadata } from "next";
import BookForm from "@/components/form/book";

export const metadata: Metadata = { title: "Edit book" };

interface EditBookPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditBookPage({ params }: EditBookPageProps) {
  const { id } = await params;

  return <BookForm mode="edit" bookId={Number(id)} />;
}
