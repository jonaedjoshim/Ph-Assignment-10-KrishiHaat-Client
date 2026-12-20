"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type Stats = {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  totalRevenue: number;
  revenueByCategory: { category: string; revenue: number; payments: number }[];
};

export function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Stats }>("/api/admin/stats")
      .then((res) => setStats(res.data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load stats"),
      );
  }, []);

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>;
  }
  if (!stats) {
    return <p className="text-sm text-muted-foreground">Loading platform analytics…</p>;
  }

  const cards = [
    ["Total users", stats.totalUsers],
    ["Total operators", `${stats.totalOperators} (${stats.pendingOperators} waiting)`],
    ["Total batches", stats.totalBatches],
    ["Total revenue", `৳${stats.totalRevenue}`],
  ];

  const maxRevenue = Math.max(
    1,
    ...stats.revenueByCategory.map((row) => row.revenue),
  );

  return (
    <div>
      <div className="grid gap-px border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="bg-white p-8">
            <p className="text-xs tracking-meta text-muted-foreground uppercase">{label}</p>
            <p className="mt-3 font-heading text-4xl text-primary">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 border border-border bg-white p-6 sm:p-8">
        <p className="font-heading text-2xl text-primary">Valid revenue by crop category</p>
        {stats.revenueByCategory.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No valid payments yet — revenue by category will appear here.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {stats.revenueByCategory.map((row) => (
              <div key={row.category}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-primary">{row.category}</span>
                  <span className="text-muted-foreground">
                    ৳{row.revenue} · {row.payments} payments
                  </span>
                </div>
                <div className="mt-2 h-2 w-full bg-sage">
                  <div
                    className="h-2 bg-accent"
                    style={{ width: `${Math.round((row.revenue / maxRevenue) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
