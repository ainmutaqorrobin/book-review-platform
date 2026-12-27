import { Metadata } from "next";
import LoginForm from "@/components/auth/login-form";
import { getSafeNextPath } from "@/lib/navigation";

export const metadata: Metadata = { title: "Log in" };

interface LoginPageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;

  return <LoginForm nextPath={getSafeNextPath(next)} />;
}
