"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type CropRef = { _id: string; name?: string; nameBn?: string };
type Batch = {
  _id: string;
  code: string;
  title?: string;
  cropName?: string;
  totalKg?: number;
  availableKg?: number;
  district: string;
  cropId: CropRef | string;
};

type Order = {
  _id: string;
  buyerEmail: string;
  buyerName?: string;
  buyerPhone?: string;
  deliveryDistrict?: string;
  deliveryAddress?: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge?: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "dispatched" | "delivered" | "failed" | "cancelled";
  paymentStatus: "unpaid" | "pending" | "paid" | "failed" | "refund_pending" | "refunded";
  tranId?: string;
  createdAt: string;
};

type BatchesResponse = { success: boolean; items: Batch[] };
type OrdersResponse = { success: boolean; items: Order[]; total: number };

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export function BatchOrders({ initialBatchId }: { initialBatchId?: string } = {}) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<BatchesResponse>("/api/batches/mine?limit=50");
        setBatches(res.items);
        setSelected(
          initialBatchId && res.items.some((item) => item._id === initialBatchId)
            ? initialBatchId
            : (res.items[0]?._id ?? ""),
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load batches");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  useEffect(() => {
    if (!selected) {
      setOrders([]);
      return;
    }
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<OrdersResponse>(
          `/api/orders/batch/${selected}?limit=50`,
        );
        setOrders(res.items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load orders");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [selected]);

  const batch = batches.find((item) => item._id === selected);
  const crop = batch && typeof batch.cropId === "object" ? batch.cropId : null;
  const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
  const kgSold = paidOrders.reduce((sum, order) => sum + order.quantityKg, 0);
  const revenue = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);

  return (
    <div className="border border-border bg-white">
      <div className="border-b border-border px-6 py-5">
        <p className="font-heading text-2xl text-primary">Batch orders</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {loading ? "Loading..." : `${batches.length} batches`}
        </p>
        {batches.length > 0 ? (
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="mt-4 h-10 w-full max-w-sm rounded-sm border border-input bg-background px-3 text-sm"
            aria-label="Select batch"
          >
            {batches.map((item) => {
              const itemCrop =
                typeof item.cropId === "object" ? item.cropId : null;
              return (
                <option key={item._id} value={item._id}>
                  {item.title ?? item.cropName ?? itemCrop?.name ?? "Harvest"} · {item.district} · {item.code}
                </option>
              );
            })}
          </select>
        ) : null}
      </div>

      {error ? (
        <div className="px-6 py-8">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      ) : loading ? (
        <div className="px-6 py-10 text-sm text-muted-foreground">
          Loading orders...
        </div>
      ) : !batch ? (
        <div className="px-6 py-10 text-sm text-muted-foreground">
          No batches yet. Create one to see pre-orders here.
        </div>
      ) : orders.length === 0 ? (
        <div className="px-6 py-10 text-sm text-muted-foreground">
          No orders for this batch yet.
        </div>
      ) : (
        <>
          <div className="grid gap-px border-b border-border bg-border sm:grid-cols-4">
            {[
              ["Total orders", String(orders.length)],
              ["Kg sold", `${kgSold} kg`],
              ["Kg left", `${batch.availableKg ?? "—"} kg`],
              ["Revenue", `৳${revenue}`],
            ].map(([label, value]) => (
              <div key={label} className="bg-background px-6 py-4">
                <p className="text-xs tracking-meta text-muted-foreground uppercase">{label}</p>
                <p className="mt-1 font-heading text-xl text-primary">{value}</p>
              </div>
            ))}
          </div>
          <div className="border-b border-border bg-background px-6 py-4 text-sm text-muted-foreground">
            {batch.title ?? batch.cropName ?? crop?.name ?? "Harvest"} · {batch.district}
          </div>
          <div className="divide-y divide-border">
            {orders.map((order) => (
              <div key={order._id} className="px-6 py-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-primary">
                      {order.buyerName || order.buyerEmail}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {order.quantityKg} kg · ৳{order.pricePerKg}/kg
                      {order.deliveryCharge ? ` + ৳${order.deliveryCharge}` : ""} · ৳{order.totalAmount}
                      {order.buyerPhone ? ` · ${order.buyerPhone}` : ""}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {[order.deliveryDistrict, order.deliveryAddress].filter(Boolean).join(" · ")}
                    </p>
                    <p className="mt-1 text-xs tracking-meta text-muted-foreground uppercase">
                      {formatDate(order.createdAt)} · {order.tranId ?? order._id}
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
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
