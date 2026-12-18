"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { loginSchema, type LoginInput } from "@/lib/validation/auth";

export function LoginForm({ callbackPath }: { callbackPath: string }) {
  const router = useRouter();
  const [form, setForm] = useState<LoginInput>({
    email: "",
    password: "",
    rememberMe: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const parsed = loginSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const { error } = await authClient.signIn.email({
      email: parsed.data.email,
      password: parsed.data.password,
      rememberMe: parsed.data.rememberMe,
      callbackURL: callbackPath,
    });

    setSubmitting(false);

    // One generic message for wrong credentials and unknown accounts.
    if (error) {
      setServerError("Email or password is incorrect. Please try again.");
      return;
    }

    router.push(callbackPath);
    router.refresh();
  };

  const handleGoogle = async () => {
    setServerError(null);
    setGoogleLoading(true);

    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: callbackPath,
    });

    setGoogleLoading(false);
    if (error) setServerError("Google sign-in is unavailable right now.");
  };

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Welcome back
      </p>
      <h1 className="mt-3 font-heading text-4xl tracking-heading text-primary">
        Log in to KrishiHaat.
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Your reservations, batches and orders — all in one place.
      </p>

      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={googleLoading}
        onClick={handleGoogle}
        className="mt-8 w-full rounded-sm"
      >
        {googleLoading ? "Connecting…" : "Continue with Google"}
      </Button>

      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs tracking-meta text-muted-foreground uppercase">
          or with email
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form className="space-y-5" onSubmit={handleSubmit} noValidate>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="h-10 rounded-sm"
          />
          {errors.email ? (
            <p id="email-error" role="alert" className="text-xs text-destructive">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                password: event.target.value,
              }))
            }
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            className="h-10 rounded-sm"
          />
          {errors.password ? (
            <p
              id="password-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.password}
            </p>
          ) : null}
        </div>

        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            name="rememberMe"
            checked={form.rememberMe}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                rememberMe: event.target.checked,
              }))
            }
            className="accent-primary"
          />
          Keep me signed in
        </label>

        {serverError ? (
          <p role="alert" className="text-sm text-destructive">
            {serverError}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          disabled={submitting}
          className="w-full rounded-sm"
        >
          {submitting ? "Logging in…" : "Log in"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        New to KrishiHaat?{" "}
        <Link href="/register" className="font-medium text-primary underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
