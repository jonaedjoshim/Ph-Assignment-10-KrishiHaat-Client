"use client";

import { useEffect, useState } from "react";

import { MotionReveal } from "@/components/site/motion-reveal";
import { apiFetch } from "@/lib/api";

type PaymentOrder = {
  _id: string;
  cropName?: string;
  batchTitle?: string;
  quantityKg?: number;
  totalAmount?: number;
  status?: string;
};

type Payment = {
  _id: string;
  tranId: string;
  amount: number;
  currency: string;
  status: string;
  cardType?: string;
  cropName?: string;
  orderId?: PaymentOrder | string;
  createdAt: string;
};

const statusLabel: Record<string, string> = {
  valid: "VALID",
  failed: "FAILED",
  cancelled: "CANCELLED",
  pending: "PENDING",
  processing: "PENDING",
  refund_pending: "REFUND PENDING",
  refunded: "REFUNDED",
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export function UserPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Payment[] }>("/api/payments/mine")
      .then((res) => setPayments(res.data))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Could not load payments"),
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading payment history…</p>;
  }
  if (error) {
    return <p className="text-sm text-destructive">{error}</p>;
  }
  if (payments.length === 0) {
    return (
      <div className="border-l-4 border-accent bg-white px-6 py-8">
        <p className="font-heading text-xl text-primary">No payments yet.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Payments appear here after you pay for a pre-order.
        </p>
      </div>
    );
  }

  return (
    <div className="border border-border bg-white">
      <div className="border-b border-border px-6 py-5">
        <p className="font-heading text-2xl text-primary">Payment history</p>
        <p className="mt-1 text-sm text-muted-foreground">{payments.length} payments</p>
      </div>
      <div className="divide-y divide-border">
        {payments.map((payment, index) => {
          const order =
            payment.orderId && typeof payment.orderId === "object"
              ? payment.orderId
              : null;
          return (
            <MotionReveal key={payment._id} delay={Math.min(index, 8) * 0.04}>
            <div key={payment._id} className="flex flex-wrap items-start justify-between gap-4 px-6 py-5">
              <div>
                <p className="font-medium text-primary">
                  {payment.cropName ?? order?.cropName ?? order?.batchTitle ?? "Harvest pre-order"}
                </p>
                <p className="mt-2 font-heading text-2xl leading-none text-primary">
                  ৳{payment.amount}{" "}
                  <span className="text-xs tracking-meta text-muted-foreground uppercase">
                    {payment.currency}
                  </span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {payment.cardType ? `${payment.cardType} · ` : ""}
                  {order?.quantityKg ? `${order.quantityKg} kg` : ""}
                </p>
                <p className="mt-1 text-xs tracking-meta text-muted-foreground uppercase">
                  {formatDate(payment.createdAt)} · {payment.tranId}
                </p>
              </div>
              <span
                className={`border px-3 py-1 text-xs tracking-meta uppercase ${
                  payment.status === "valid"
                    ? "border-primary bg-sage text-primary"
                    : payment.status === "failed" || payment.status === "cancelled"
                      ? "border-destructive text-destructive"
                      : payment.status === "refund_pending" || payment.status === "refunded"
                        ? "border-accent bg-accent/10 text-primary"
                        : "border-border text-muted-foreground"
                }`}
              >
                {statusLabel[payment.status] ?? payment.status}
              </span>
            </div>
            </MotionReveal>
          );
        })}
      </div>
    </div>
  );
}
