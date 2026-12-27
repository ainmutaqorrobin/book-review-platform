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

const FALLBACK_ERROR_MESSAGE = "Check the details and try again.";

const INITIAL_FORM_STATE = { name: "", username: "", password: "" };

export default function SignupForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const { isAuthenticated, isLoading, login, signup } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM_STATE);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const loginHref = `/login?next=${encodeURIComponent(nextPath)}`;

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

    const signupResponse = await signup(form);

    if (!signupResponse.success) {
      setIsSubmitting(false);
      setSubmitError(signupResponse.message || FALLBACK_ERROR_MESSAGE);
      return;
    }

    const loginResponse = await login(form.username, form.password);
    setIsSubmitting(false);

    if (!loginResponse.success) {
      toast.success("Account created. Log in to continue.");
      router.replace(loginHref);
      return;
    }

    // The effect above opens the next page once the user is loaded.
    toast.success("Account created");
  };

  return (
    <>
      <PageHeader title="Create an account" />

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <TextField id="name" label="Name" hint="Shown on your reviews.">
          <Input
            id="name"
            type="text"
            name="name"
            autoComplete="name"
            aria-describedby="name-hint"
            value={form.name}
            onChange={updateField("name")}
            required
          />
        </TextField>

        <TextField id="username" label="Username" hint="You log in with this.">
          <Input
            id="username"
            type="text"
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby="username-hint"
            value={form.username}
            onChange={updateField("username")}
            required
          />
        </TextField>

        <TextField id="password" label="Password" hint="At least 6 characters.">
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            aria-describedby="password-hint"
            value={form.password}
            onChange={updateField("password")}
            minLength={6}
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
          Create account
        </Button>
      </form>

      <p className="mt-6 text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-medium text-primary underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </>
  );
}
