"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type CropRef = { _id: string; name?: string; nameBn?: string };
type Batch = {
  _id: string;
  code: string;
  district: string;
  cropId: CropRef | string;
};

type Order = {
  _id: string;
  userEmail: string;
  userName?: string;
  quantityKg: number;
  unitPrice: number;
  totalAmount: number;
  status: "pending" | "confirmed" | "cancelled";
  paymentStatus: "pending" | "paid" | "failed" | "refund_pending" | "refunded";
  phone?: string;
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

export function BatchOrders() {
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
        setSelected(res.items[0]?._id ?? "");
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
  const reservedKg = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.quantityKg, 0);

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
                  {itemCrop?.name ?? "Harvest"} · {item.district} · {item.code}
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
          <div className="border-b border-border bg-background px-6 py-4 text-sm text-muted-foreground">
            {crop?.name ?? "Harvest"} · {batch.district} · {reservedKg} kg reserved in{" "}
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </div>
          <div className="divide-y divide-border">
            {orders.map((order) => (
              <div key={order._id} className="px-6 py-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-primary">
                      {order.userName || order.userEmail}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {order.quantityKg} kg · ৳{order.unitPrice}/kg · ৳{order.totalAmount}
                      {order.phone ? ` · ${order.phone}` : ""}
                    </p>
                    <p className="mt-1 text-xs tracking-meta text-muted-foreground uppercase">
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
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
