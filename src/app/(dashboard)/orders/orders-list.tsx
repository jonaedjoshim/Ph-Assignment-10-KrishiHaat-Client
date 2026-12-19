"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

type CropRef = { name?: string; nameBn?: string };
type BatchRef = {
  _id: string;
  code?: string;
  district?: string;
  cropId?: CropRef | string;
};

type Order = {
  _id: string;
  batchId: BatchRef | string;
  quantityKg: number;
  unitPrice: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "cancelled";
  paymentStatus: "pending" | "paid" | "failed" | "refund_pending" | "refunded";
  createdAt: string;
};

type OrdersResponse = {
  success: boolean;
  items: Order[];
  total: number;
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export function OrdersList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<OrdersResponse>("/api/orders?limit=50");
        setOrders(res.items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load orders");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading orders...</p>;
  }

  if (error) {
    return (
      <div className="border-l-4 border-destructive bg-white px-6 py-8">
        <p className="font-medium text-primary">Orders could not be loaded.</p>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-5 rounded-sm"
          onClick={() => window.location.reload()}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="border-l-4 border-accent bg-white px-6 py-8">
        <p className="font-heading text-xl text-primary">No orders yet.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse open harvests and place your first pre-order.
        </p>
        <Button asChild variant="outline" size="sm" className="mt-5 rounded-sm">
          <Link href="/batches">Browse harvests</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="border border-border bg-white">
      <div className="border-b border-border px-6 py-5">
        <p className="font-heading text-2xl text-primary">Order history</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </p>
      </div>
      <div className="divide-y divide-border">
        {orders.map((order) => {
          const batch = typeof order.batchId === "string" ? null : order.batchId;
          const crop = batch && typeof batch.cropId === "object" ? batch.cropId : null;
          const title =
            crop?.nameBn || crop?.name || batch?.code || "Harvest batch";
          return (
            <div key={order._id} className="px-6 py-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-primary">{title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {batch?.district ? `${batch.district} · ` : ""}
                    {order.quantityKg} kg · ৳{order.unitPrice}/kg · ৳{order.totalAmount}
                  </p>
                  <p className="mt-2 text-xs tracking-meta text-muted-foreground uppercase">
                    {formatDate(order.createdAt)} · {order._id}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="border border-border px-3 py-1 text-xs tracking-meta text-primary uppercase">
                    {order.status}
                  </span>
                  <span
                    className={`border px-3 py-1 text-xs tracking-meta uppercase ${
                      order.paymentStatus === "paid"
                        ? "border-primary bg-sage text-primary"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {order.paymentStatus.replace("_", " ")}
                  </span>
                </div>
              </div>
              {batch?._id ? (
                <Link
                  href={`/batches/${batch._id}`}
                  className="mt-3 inline-block text-xs font-medium text-primary underline"
                >
                  View harvest
                </Link>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
