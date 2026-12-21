"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type CropRef = { name?: string; nameBn?: string };
type BatchRef = { _id?: string; code?: string; district?: string; cropId?: CropRef | string };
type OrderRef = {
  _id: string;
  userEmail?: string;
  quantityKg?: number;
  totalAmount?: number;
  status?: string;
  paymentStatus?: string;
  batchId?: BatchRef | string;
};

type Payment = {
  _id: string;
  tranId: string;
  amount: number;
  currency: string;
  status: string;
  paidAt?: string;
  createdAt: string;
  orderId: OrderRef | string;
};

type PaymentsResponse = {
  success: boolean;
  items: Payment[];
  total: number;
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export function Transactions() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<PaymentsResponse>("/api/payments/all?limit=50");
        setPayments(res.items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load payments");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading payments...</p>;
  }

  if (error) {
    return (
      <div className="border-l-4 border-destructive bg-white px-6 py-8">
        <p className="font-medium text-primary">Payments could not be loaded.</p>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="border border-border bg-white">
      <div className="border-b border-border px-6 py-5">
        <p className="font-heading text-2xl text-primary">Transactions</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {payments.length} {payments.length === 1 ? "payment" : "payments"}
        </p>
      </div>
      {payments.length === 0 ? (
        <div className="px-6 py-10 text-sm text-muted-foreground">
          No payments recorded yet.
        </div>
      ) : (
        <div className="divide-y divide-border">
          {payments.map((payment) => {
            const order = typeof payment.orderId === "object" ? payment.orderId : null;
            const batch = order && typeof order.batchId === "object" ? order.batchId : null;
            const crop = batch && typeof batch.cropId === "object" ? batch.cropId : null;
            return (
              <div key={payment._id} className="px-6 py-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-primary">
                      ৳{payment.amount} {payment.currency}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {crop?.name ?? batch?.code ?? "Harvest"} · {order?.userEmail ?? "Buyer"}
                      {order?.quantityKg ? ` · ${order.quantityKg} kg` : ""}
                    </p>
                    <p className="mt-1 text-xs tracking-meta text-muted-foreground uppercase">
                      {formatDate(payment.createdAt)} · {payment.tranId}
                    </p>
                  </div>
                  <span
                    className={`border px-3 py-1 text-xs tracking-meta uppercase ${
                      payment.status === "valid"
                        ? "border-primary bg-sage text-primary"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {payment.status.replace("_", " ")}
                  </span>
                </div>
                {order?._id ? (
                  <Link
                    href={`/orders?orderId=${order._id}`}
                    className="mt-3 inline-block text-xs font-medium text-primary underline"
                  >
                    View order
                  </Link>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
