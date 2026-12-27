"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import PageHeader from "@/components/common/page-header";
import PasswordInput from "@/components/common/password-input";
import { FormError, TextField } from "@/components/form/text-field";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

const FALLBACK_ERROR_MESSAGE = "Check your username and password.";

const INITIAL_FORM_STATE = { username: "", password: "" };

export default function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const { isAuthenticated, isLoading, login } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace(nextPath);
    }
  }, [isAuthenticated, isLoading, nextPath, router]);

  const updateField =
    (field: keyof typeof INITIAL_FORM_STATE) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target;
      setForm((currentForm) => ({ ...currentForm, [field]: value }));
      setSubmitError(null);
    };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);

    const response = await login(form.username, form.password);

    setIsSubmitting(false);

    if (!response.success) {
      setSubmitError(response.message || FALLBACK_ERROR_MESSAGE);
      return;
    }

    // The effect above opens the next page once the user is loaded.
    toast.success("Logged in");
  };

  return (
    <>
      <PageHeader title="Log in" />

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <TextField id="username" label="Username">
          <Input
            id="username"
            type="text"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={form.username}
            onChange={updateField("username")}
            required
          />
        </TextField>

        <TextField id="password" label="Password">
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            value={form.password}
            onChange={updateField("password")}
            required
          />
        </TextField>

        <FormError message={submitError} />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSubmitting}
        >
          {isSubmitting && <Spinner />}
          Log in
        </Button>
      </form>

      <p className="mt-6 text-muted-foreground">
        New here?{" "}
        <Link
          href={`/signup?next=${encodeURIComponent(nextPath)}`}
          className="font-medium text-primary underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
