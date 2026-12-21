"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { districts } from "@/lib/districts";
import {
  registerSchema,
  type RegisterInput,
} from "@/lib/validation/auth";

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<RegisterInput>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user",
    phone: "",
    district: "",
    farmName: "",
    address: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const setField = <K extends keyof RegisterInput>(
    field: K,
    value: RegisterInput[K],
  ) => setForm((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError(null);

    const parsed = registerSchema.safeParse(form);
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

    const { confirmPassword: _confirmPassword, ...values } = parsed.data;
    const { error } = await authClient.signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      role: values.role,
      phone: values.phone ?? "",
      district: values.district ?? "",
      farmName: values.farmName ?? "",
      address: values.address ?? "",
      callbackURL: "/",
    });

    setSubmitting(false);

    // Generic message: never reveal whether an email is already registered.
    if (error) {
      const message =
        "We couldn't create that account. Check your details, or sign in if you already have one.";
      setServerError(message);
      toast.error(message);
      return;
    }

    toast.success("Account created — welcome to KrishiHaat.");
    router.push(
      parsed.data.role === "operator" ? "/dashboard/operator" : "/dashboard/user",
    );
    router.refresh();
  };

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Join the harvest
      </p>
      <h1 className="mt-3 font-heading text-4xl tracking-heading text-primary">
        Create your account.
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        One account for pre-ordering harvests — or for listing your farm group.
      </p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
        <Field id="name" label="Full name" error={errors.name}>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={(event) => setField("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className="h-10 rounded-sm"
          />
        </Field>

        <Field id="email" label="Email" error={errors.email}>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => setField("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className="h-10 rounded-sm"
          />
        </Field>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">I am a</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["user", "operator"] as const).map((role) => (
              <label
                key={role}
                className={`flex cursor-pointer items-center gap-3 border px-4 py-3 text-sm transition-colors ${
                  form.role === role
                    ? "border-primary bg-sage text-primary"
                    : "border-border bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value={role}
                  checked={form.role === role}
                  onChange={() => setField("role", role)}
                  className="accent-primary"
                />
                {role === "user" ? "Buyer" : "Farmer group"}
              </label>
            ))}
          </div>
        </fieldset>

        {form.role === "operator" ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="farmName" label="Farm group name" error={errors.farmName}>
              <Input
                id="farmName"
                name="farmName"
                value={form.farmName}
                onChange={(event) => setField("farmName", event.target.value)}
                aria-invalid={Boolean(errors.farmName)}
                className="h-10 rounded-sm"
              />
            </Field>
            <Field id="district" label="District" error={errors.district}>
              <select
                id="district"
                name="district"
                value={form.district}
                onChange={(event) => setField("district", event.target.value)}
                aria-invalid={Boolean(errors.district)}
                className="h-10 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground"
              >
                <option value="">Select district</option>
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="phone" label="Phone (optional)" error={errors.phone}>
              <Input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(event) => setField("phone", event.target.value)}
                aria-invalid={Boolean(errors.phone)}
                className="h-10 rounded-sm sm:col-span-2"
              />
            </Field>
            <Field id="address" label="Address" error={errors.address}>
              <Input
                id="address"
                name="address"
                autoComplete="street-address"
                value={form.address}
                onChange={(event) => setField("address", event.target.value)}
                aria-invalid={Boolean(errors.address)}
                className="h-10 rounded-sm sm:col-span-2"
              />
            </Field>
          </div>
        ) : null}

        <Field id="password" label="Password" error={errors.password}>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.password}
              onChange={(event) => setField("password", event.target.value)}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className="h-10 rounded-sm pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>

        <Field
          id="confirmPassword"
          label="Confirm password"
          error={errors.confirmPassword}
        >
          <div className="relative">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(event) =>
                setField("confirmPassword", event.target.value)
              }
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword ? "confirmPassword-error" : undefined
              }
              className="h-10 rounded-sm pr-10"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((v) => !v)}
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
            >
              {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>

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
          {submitting ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
