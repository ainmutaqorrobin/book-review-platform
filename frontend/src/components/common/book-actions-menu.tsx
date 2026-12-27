"use client";

import Link from "next/link";
import { useState } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Book, deleteBook } from "@/utils/api/books";
import ConfirmationDialog from "./confirmation-dialog";

interface BookActionsMenuProps {
  book: Pick<Book, "id" | "title" | "owner_user_id">;
  onDeleted: () => void;
  variant?: "outline" | "ghost";
  className?: string;
}

/** Edit and delete. Renders nothing for people who cannot manage the book. */
export default function BookActionsMenu({
  book,
  onDeleted,
  variant = "outline",
  className,
}: BookActionsMenuProps) {
  const { isLoading, role, user } = useAuth();
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const canManageBook =
    !isLoading &&
    (role === "admin" || (role === "user" && user?.id === book.owner_user_id));

  if (!canManageBook) {
    return null;
  }

  const handleDelete = async () => {
    const response = await deleteBook(book.id);

    if (!response.success) {
      toast.error(response.message || "Failed to delete book.");
      return false;
    }

    toast.success("Book deleted");
    onDeleted();
    return true;
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant={variant}
            size="icon"
            aria-label={`More actions for ${book.title}`}
            className={className}
          >
            <MoreHorizontal className="size-5" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem asChild>
            <Link href={`/books/${book.id}/edit`}>
              <Pencil aria-hidden="true" />
              Edit book
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setIsConfirmingDelete(true)}
          >
            <Trash2 aria-hidden="true" />
            Delete book
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmationDialog
        open={isConfirmingDelete}
        onOpenChange={setIsConfirmingDelete}
        title={`Delete "${book.title}"?`}
        description="This also deletes its reviews. You cannot undo this."
        actionText="Delete book"
        onConfirm={handleDelete}
      />
    </>
  );
}
