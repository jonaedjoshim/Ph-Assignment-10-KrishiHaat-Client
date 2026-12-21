"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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
          <div className="mt-6 h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.revenueByCategory} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="category" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(value) => `৳${value}`} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={64} />
                <Tooltip formatter={(value) => [`৳${value}`, "Revenue"]} />
                <Bar dataKey="revenue" fill="#244C35" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
              {stats.revenueByCategory.map((row) => (
                <span key={row.category}>
                  {row.category}: {row.payments} payments
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
