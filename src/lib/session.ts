import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

export type AppRole = "user" | "operator" | "admin";

export type AppSession = {
  user: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    role: AppRole;
    isVerified?: boolean;
  };
};

export async function getServerSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session as AppSession | null;
}

export async function requireSession(callbackPath = "/dashboard") {
  const session = await getServerSession();
  if (!session) {
    redirect(`/login?callback=${encodeURIComponent(callbackPath)}`);
  }
  return session;
}

export function roleHome(role: AppRole) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/user";
}
