"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface MobileMenuProps {
  isLoading: boolean;
  userName?: string;
  onLogout: () => Promise<void>;
}

const itemClassName =
  "flex h-12 w-full cursor-pointer items-center rounded-md px-3 text-left text-base font-medium outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50";

function MenuLink({ href, children }: { href: string; children: string }) {
  return (
    <SheetClose asChild>
      <Link href={href} className={itemClassName}>
        {children}
      </Link>
    </SheetClose>
  );
}

export default function MobileMenu({
  isLoading,
  userName,
  onLogout,
}: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    setIsOpen(false);
    await onLogout();
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open menu"
          className="lg:hidden"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{userName ?? "Menu"}</SheetTitle>
          <SheetDescription className="sr-only">
            Site navigation and account actions
          </SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col gap-1 px-3">
          <MenuLink href="/books">Browse books</MenuLink>
          {userName && (
            <>
              <MenuLink href="/create-book">Add book</MenuLink>
              <MenuLink href="/books?scope=mine">Your books</MenuLink>
              <hr className="my-2" />
              <MenuLink href="/account/password">Change password</MenuLink>
              <button
                type="button"
                className={itemClassName}
                onClick={() => void handleLogout()}
              >
                Log out
              </button>
            </>
          )}
          {!isLoading && !userName && (
            <>
              <hr className="my-2" />
              <MenuLink href="/login">Log in</MenuLink>
              <MenuLink href="/signup">Sign up</MenuLink>
            </>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
