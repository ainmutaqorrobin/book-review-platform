import { Metadata } from "next";
import BookForm from "@/components/form/book";

export const metadata: Metadata = { title: "Add book" };

export default function CreateBookPage() {
  return <BookForm mode="create" />;
}
