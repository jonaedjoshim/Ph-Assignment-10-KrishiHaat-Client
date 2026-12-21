"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type Stats = {
  totalOrders: number;
  activeOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
};

export function UserOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <div className="grid gap-px border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([label, value]) => (
        <div key={label} className="bg-white p-8">
          <p className="text-xs tracking-meta text-muted-foreground uppercase">{label}</p>
          <p className="mt-3 font-heading text-4xl text-primary">{value}</p>
        </div>
      ))}
    </div>
  );
}
