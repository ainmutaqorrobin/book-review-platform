import { Metadata } from "next";
import ReviewForm from "@/components/form/review";

export const metadata: Metadata = { title: "Write a review" };

interface IProps {
  params: Promise<{ id: string }>;
}

export default async function CreateReviewPage({ params }: IProps) {
  const { id } = await params;

  return <ReviewForm bookId={id} />;
}
