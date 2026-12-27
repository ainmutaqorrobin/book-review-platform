"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import AccountMenu from "@/components/layout/account-menu";
import BrandLink from "@/components/layout/brand-link";
import HeaderSearch from "@/components/layout/header-search";
import MobileMenu from "@/components/layout/mobile-menu";
import ThemeToggle from "@/components/layout/theme-toggle";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, isLoading, logout, role, user } = useAuth();

  const handleLogout = async () => {
    const response = await logout();

    if (!response.success) {
      toast.error(response.message || "Failed to log out.");
      return;
    }

    toast.success("Logged out");
    router.push("/");
    router.refresh();
  };

  return (
    <header className="z-40 border-b bg-card lg:sticky lg:top-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-2 gap-y-2 px-4 py-2.5 sm:px-6 lg:px-8">
        <BrandLink className="-ml-2" />

        <div className="order-last w-full lg:order-none lg:mx-4 lg:w-auto lg:max-w-md lg:flex-1">
          <Suspense fallback={<div className="h-11" />}>
            <HeaderSearch />
          </Suspense>
        </div>

        <nav
          aria-label="Main"
          className="ml-auto hidden items-center gap-1 lg:flex"
        >
          <Button asChild variant="ghost">
            <Link
              href="/books"
              aria-current={pathname === "/books" ? "page" : undefined}
            >
              Browse
            </Link>
          </Button>
          {isAuthenticated && (
            <Button asChild variant="ghost">
              <Link href="/create-book">
                <Plus aria-hidden="true" />
                Add book
              </Link>
            </Button>
          )}
          {!isLoading && !isAuthenticated && (
            <>
              <Button asChild variant="ghost">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/signup">Sign up</Link>
              </Button>
            </>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <ThemeToggle />
          {user && (
            <div className="hidden lg:block">
              <AccountMenu
                isAdmin={role === "admin"}
                userName={user.name}
                onLogout={handleLogout}
              />
            </div>
          )}
          <MobileMenu
            isLoading={isLoading}
            userName={user?.name}
            onLogout={handleLogout}
          />
        </div>
      </div>
    </header>
  );
}
