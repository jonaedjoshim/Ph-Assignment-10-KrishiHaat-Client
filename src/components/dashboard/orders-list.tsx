"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { MotionReveal } from "@/components/site/motion-reveal";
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
  batchTitle?: string;
  cropName?: string;
  farmName?: string;
  image?: string;
  harvestDate?: string;
  tranId?: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge?: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "dispatched" | "delivered" | "failed" | "cancelled";
  paymentStatus: "unpaid" | "pending" | "paid" | "failed" | "refund_pending" | "refunded";
  createdAt: string;
};

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
] as const;

const statusClasses: Record<Order["status"], string> = {
  pending: "border-border text-muted-foreground",
  confirmed: "border-primary bg-sage text-primary",
  dispatched: "border-accent bg-accent/10 text-primary",
  delivered: "border-primary bg-primary text-white",
  failed: "border-destructive text-destructive",
  cancelled: "border-border bg-background text-muted-foreground line-through",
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
  const [statusFilter, setStatusFilter] = useState("");
  const [highlightId, setHighlightId] = useState<string | null>(null);

  useEffect(() => {
    setHighlightId(new URLSearchParams(window.location.search).get("orderId"));
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const query = statusFilter
          ? `/api/orders?limit=50&status=${statusFilter}`
          : "/api/orders?limit=50";
        const res = await apiFetch<OrdersResponse>(query);
        setOrders(res.items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load orders");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [statusFilter]);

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
        <div className="mt-4 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.value || "all"}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              className={`border px-3 py-1.5 text-xs font-medium ${
                statusFilter === filter.value
                  ? "border-primary bg-primary text-white"
                  : "border-border text-muted-foreground hover:text-primary"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>
      <div className="divide-y divide-border">
        {orders.map((order, index) => {
          const batch = typeof order.batchId === "string" ? null : order.batchId;
          const crop = batch && typeof batch.cropId === "object" ? batch.cropId : null;
          const title =
            order.batchTitle ||
            order.cropName ||
            crop?.nameBn ||
            crop?.name ||
            batch?.code ||
            "Harvest batch";
          return (
            <MotionReveal key={order._id} delay={Math.min(index, 8) * 0.04}>
            <div
              key={order._id}
              className={
                order._id === highlightId
                  ? "flex gap-4 bg-accent/10 px-6 py-5 ring-1 ring-accent ring-inset"
                  : "flex gap-4 px-6 py-5"
              }
            >
              {order.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={order.image}
                  alt={title}
                  className="hidden size-20 shrink-0 object-cover sm:block"
                />
              ) : null}
              <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium text-primary">{title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {order.farmName ? `${order.farmName} · ` : ""}
                    {batch?.district ? `${batch.district} · ` : ""}
                    {order.quantityKg} kg · ৳{order.pricePerKg}/kg
                    {order.deliveryCharge ? ` + ৳${order.deliveryCharge}` : ""} · ৳{order.totalAmount}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {order.harvestDate ? `Harvest ${formatDate(order.harvestDate)} · ` : ""}
                    {order.tranId ?? order._id}
                  </p>
                  <p className="mt-2 text-xs tracking-meta text-muted-foreground uppercase">
                    {formatDate(order.createdAt)} · {order._id}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`border px-3 py-1 text-xs tracking-meta uppercase ${statusClasses[order.status]}`}>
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
            </MotionReveal>
          );
        })}
      </div>
    </div>
  );
}
