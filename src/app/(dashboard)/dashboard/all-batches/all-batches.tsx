"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type CropRef = { _id: string; name?: string; nameBn?: string };
type Batch = {
  _id: string;
  code: string;
  cropId: CropRef | string;
  operatorName?: string;
  operatorEmail?: string;
  district: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  harvestDate: string;
  status: "open" | "dispatched" | "delivered" | "cancelled";
};

type BatchesResponse = { success: boolean; items: Batch[]; total: number };

export function AllBatches() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<BatchesResponse>("/api/batches/all?limit=50");
        setBatches(res.items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load batches");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading batches...</p>;
  }

  if (error) {
    return (
      <div className="border-l-4 border-destructive bg-white px-6 py-8">
        <p className="font-medium text-primary">Batches could not be loaded.</p>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (batches.length === 0) {
    return (
      <div className="border-l-4 border-accent bg-white px-6 py-8">
        <p className="font-heading text-xl text-primary">No batches yet.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Farmer groups will appear here once they open a harvest.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-border bg-white">
      <div className="border-b border-border px-6 py-5">
        <p className="font-heading text-2xl text-primary">All harvest batches</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {batches.length} {batches.length === 1 ? "batch" : "batches"}
        </p>
      </div>
      <div className="divide-y divide-border">
        {batches.map((batch) => {
          const crop = typeof batch.cropId === "object" ? batch.cropId : null;
          return (
            <div key={batch._id} className="px-6 py-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-primary">
                    {crop?.nameBn || crop?.name || "Harvest"} · {batch.district}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {batch.code} · ৳{batch.pricePerKg}/kg · {batch.availableKg}/{batch.totalKg} kg left
                  </p>
                  <p className="mt-1 text-xs tracking-meta text-muted-foreground uppercase">
                    {batch.operatorName || batch.operatorEmail || "Farmer group"}
                  </p>
                </div>
                <span className="border border-border px-3 py-1 text-xs tracking-meta text-primary uppercase">
                  {batch.status}
                </span>
              </div>
              <Link
                href={`/batches/${batch._id}`}
                className="mt-3 inline-block text-xs font-medium text-primary underline"
              >
                View batch
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
