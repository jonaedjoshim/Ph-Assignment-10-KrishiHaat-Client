import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name.").max(80),
    email: z.email("Enter a valid email address."),
    password: z
      .string()
      .min(6, "Use at least 6 characters.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[a-z]/, "Include at least one lowercase letter.")
      .max(128, "Keep the password under 128 characters."),
    confirmPassword: z.string().min(1, "Confirm your password."),
    role: z.enum(["user", "operator"]),
    phone: z.string().trim().max(20).optional(),
    district: z.string().trim().max(60).optional(),
    farmName: z.string().trim().max(80).optional(),
    address: z.string().trim().max(160).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export type RegisterInput = z.input<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
  rememberMe: z.boolean(),
});

export type LoginInput = z.input<typeof loginSchema>;

/** Only relative in-app paths are allowed — blocks //evil.com and scheme URLs. */
export function safeInternalPath(
  value: string | string[] | undefined,
  fallback = "/",
): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return fallback;

  try {
    const decoded = decodeURIComponent(raw);
    if (
      !decoded.startsWith("/") ||
      decoded.startsWith("//") ||
      decoded.includes("\\") ||
      /[\u0000-\u001F\u007F]/.test(decoded)
    ) {
      return fallback;
    }

    const url = new URL(decoded, "http://localhost");
    if (url.origin !== "http://localhost") return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
