"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type Stats = {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
};

export function OperatorOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Stats }>("/api/operator/stats")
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
    ["Total batches", stats.totalBatches],
    ["Open batches", stats.openBatches],
    ["Total kg sold", `${stats.totalKgSold} kg`],
    ["Total revenue", `৳${stats.totalRevenue}`],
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
