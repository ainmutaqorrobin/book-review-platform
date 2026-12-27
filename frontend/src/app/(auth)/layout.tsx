import { ReactNode } from "react";
import BrandLink from "@/components/layout/brand-link";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-4 pb-16 pt-6 sm:pt-16">
      <BrandLink className="-ml-2 self-start" />
      <div className="mt-8">{children}</div>
    </main>
  );
}
