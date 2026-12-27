"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { toast } from "sonner";
import MessagePanel from "@/components/common/message-panel";
import PageHeader from "@/components/common/page-header";
import PasswordInput from "@/components/common/password-input";
import { FormError, TextField } from "@/components/form/text-field";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";

const LOGIN_NEXT_PATH = "/account/password";

interface ChangePasswordFormState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const INITIAL_FORM_STATE: ChangePasswordFormState = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function ChangePasswordPanel() {
  const { changePassword, isAuthenticated, isLoading } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const updateField =
    (field: keyof ChangePasswordFormState) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target;

      setForm((currentForm) => ({
        ...currentForm,
        [field]: value,
      }));

      if (submitError) {
        setSubmitError(null);
      }
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (form.newPassword.length < 6) {
      setSubmitError("New password must be at least 6 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setSubmitError("The two new passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const response = await changePassword({
      currentPassword: form.currentPassword,
      newPassword: form.newPassword,
    });

    setIsSubmitting(false);

    if (!response.success) {
      setSubmitError(response.message || "Your password was not changed.");
      return;
    }

    setForm(INITIAL_FORM_STATE);
    toast.success("Password changed");
  };

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading account"
        className="mx-auto max-w-md space-y-6"
      >
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-11" />
        <Skeleton className="h-11" />
        <Skeleton className="h-11" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <MessagePanel
        title="Log in to change your password"
        description="You need your current password to set a new one."
      >
        <Button asChild>
          <Link href={`/login?next=${encodeURIComponent(LOGIN_NEXT_PATH)}`}>
            Log in
          </Link>
        </Button>
      </MessagePanel>
    );
  }

  return (
    <section className="mx-auto max-w-md">
      <PageHeader title="Change password" />

      <form className="mt-8 space-y-8" onSubmit={handleSubmit}>
        <TextField id="currentPassword" label="Current password">
          <PasswordInput
            id="currentPassword"
            name="currentPassword"
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={updateField("currentPassword")}
            required
          />
        </TextField>

        <div className="space-y-5">
          <TextField
            id="newPassword"
            label="New password"
            hint="At least 6 characters."
          >
            <PasswordInput
              id="newPassword"
              name="newPassword"
              autoComplete="new-password"
              aria-describedby="newPassword-hint"
              value={form.newPassword}
              onChange={updateField("newPassword")}
              required
            />
          </TextField>

          <TextField id="confirmPassword" label="Repeat new password">
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={updateField("confirmPassword")}
              required
            />
          </TextField>
        </div>

        <FormError message={submitError} />

        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting && <Spinner />}
          Change password
        </Button>
      </form>
    </section>
  );
}
