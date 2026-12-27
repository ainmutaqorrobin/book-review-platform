import { Metadata } from "next";
import SignupForm from "@/components/auth/signup-form";
import { getSafeNextPath } from "@/lib/navigation";

export const metadata: Metadata = { title: "Sign up" };

interface SignupPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { next } = await searchParams;

  return <SignupForm nextPath={getSafeNextPath(next)} />;
}
