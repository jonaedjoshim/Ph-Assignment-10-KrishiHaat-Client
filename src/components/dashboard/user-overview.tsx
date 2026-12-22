"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type Stats = {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export function UserOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const extra = (user ?? {}) as unknown as Record<string, unknown>;
  const district = typeof extra.district === "string" ? extra.district : null;
  const phone = typeof extra.phone === "string" ? extra.phone : null;
  const joined =
    typeof extra.createdAt === "string" ? formatDate(extra.createdAt) : null;

  useEffect(() => {
    apiFetch<{ success: boolean; data: Stats }>("/api/user/stats")
      .then((res) => setStats(res.data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load stats"),
      );
  }, []);

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>;
  }
  if (!stats) {
    return <p className="text-sm text-muted-foreground">Loading your overview…</p>;
  }

  const cards = [
    ["Total orders", stats.totalOrders],
    ["Active orders", stats.activeOrders],
    ["Total kg purchased", `${stats.totalKgPurchased} kg`],
    ["Total spent", `৳${stats.totalSpent}`],
  ];

  const meta = [district, phone, joined ? `Joined ${joined}` : null].filter(
    Boolean,
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 border border-border bg-white p-6">
        {user?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt=""
            className="size-14 shrink-0 rounded-full object-cover ring-2 ring-sage"
          />
        ) : (
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold text-white ring-2 ring-sage">
            {(user?.name ?? "K").charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-heading text-xl text-primary">
              {user?.name ?? "Account"}
            </p>
            <span className="border border-primary/30 bg-sage px-2 py-0.5 text-xs tracking-meta text-primary uppercase">
              Buyer
            </span>
          </div>
          <p className="mt-1 truncate text-sm text-muted-foreground">
            {user?.email ?? ""}
          </p>
          {meta.length ? (
            <p className="mt-1 text-xs tracking-meta text-muted-foreground uppercase">
              {meta.join(" · ")}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm" className="rounded-sm">
            <Link href="/batches">Browse harvests</Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="rounded-sm">
            <Link href="/dashboard/assistant">Ask assistant</Link>
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-px border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="bg-white p-8">
            <p className="text-xs tracking-meta text-muted-foreground uppercase">{label}</p>
            <p className="mt-3 font-heading text-4xl text-primary">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
