import { ReactNode } from "react";
import { Label } from "@/components/ui/label";

interface TextFieldProps {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}

/** Label, control and hint kept close enough to read as one group. */
export function TextField({ id, label, hint, children }: TextFieldProps) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  return (
    <div role="alert">
      {message && (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-3 text-sm text-destructive">
          {message}
        </p>
      )}
    </div>
  );
}
