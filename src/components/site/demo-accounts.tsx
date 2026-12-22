"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { safeInternalPath } from "@/lib/validation/auth";

type DemoAccount = {
  label: string;
  email: string;
  password: string;
  note: string;
  home: string;
};

// Seeded demo accounts (also listed in the READMEs for submission).
const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    label: "Customer",
    email: "customer@demo-krishi.com",
    password: "CustomerKrishi",
    note: "Orders in every status, payment history",
    home: "/dashboard/user",
  },
  {
    label: "Farmer (verified)",
    email: "farmer@demo-krishi.com",
    password: "FarmerKrishi",
    note: "Barind Mango Growers — can create batches",
    home: "/dashboard/operator",
  },
  {
    label: "Farmer (pending)",
    email: "pending@demo-krishi.com",
    password: "FarmerKrishi",
    note: "Waiting for admin verification banner",
    home: "/dashboard/operator",
  },
  {
    label: "Admin",
    email: "admin@demo-krishi.com",
    password: "AdminKrishi",
    note: "Crops, verification, analytics",
    home: "/dashboard/admin",
  },
];

function callbackTarget(home: string) {
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("callback") ?? params.get("callbackURL");
  const safe = safeInternalPath(requested ?? undefined, "/");
  return safe !== "/" ? safe : home;
}

export function DemoAccounts({ variant = "light" }: { variant?: "light" | "dark" }) {
  const router = useRouter();
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const dark = variant === "dark";

  const loginAs = async (account: DemoAccount) => {
    if (pendingEmail) return;
    setPendingEmail(account.email);

    const target = callbackTarget(account.home);
    const { error } = await authClient.signIn.email({
      email: account.email,
      password: account.password,
      callbackURL: target,
    });

    if (error) {
      toast.error("Could not log in with this demo account. Please try again.");
      setPendingEmail(null);
      return;
    }

    toast.success(`Logged in as ${account.label}.`);
    router.push(target);
    router.refresh();
  };

  return (
    <div>
      <p
        className={
          dark
            ? "text-label font-semibold tracking-label text-sage uppercase"
            : "text-label font-semibold tracking-label text-primary uppercase"
        }
      >
        Demo accounts
      </p>
      <p className={`mt-2 text-sm ${dark ? "text-white/70" : "text-muted-foreground"}`}>
        Click one to log in and test that role.
      </p>
      <div className="mt-4 space-y-2">
        {DEMO_ACCOUNTS.map((account) => {
          const pending = pendingEmail === account.email;
          return (
            <button
              key={account.email}
              type="button"
              disabled={pendingEmail !== null}
              onClick={() => void loginAs(account)}
              className={
                dark
                  ? "block w-full border border-white/20 bg-white/5 px-4 py-3 text-left transition-colors hover:bg-white/10 disabled:opacity-60"
                  : "block w-full border border-border bg-white px-4 py-3 text-left transition-colors hover:bg-sage/40 disabled:opacity-60"
              }
            >
              <span className="flex items-baseline justify-between gap-3">
                <span
                  className={`text-sm font-semibold ${dark ? "text-white" : "text-primary"}`}
                >
                  {account.label}: {account.email}
                </span>
                <span
                  className={`shrink-0 text-xs ${dark ? "text-white/50" : "text-muted-foreground"}`}
                >
                  {pending ? "Logging in…" : account.password}
                </span>
              </span>
              <span
                className={`mt-1 block text-xs ${dark ? "text-white/70" : "text-muted-foreground"}`}
              >
                {account.note}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
