"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { MotionReveal } from "@/components/site/motion-reveal";
import { apiFetch } from "@/lib/api";

type CropRef = { name?: string; nameBn?: string };
type BatchRef = { _id?: string; code?: string; district?: string; cropId?: CropRef | string };
type OrderRef = {
  _id: string;
  buyerEmail?: string;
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
  buyerEmail?: string;
  operatorEmail?: string;
  cropName?: string;
  cardType?: string;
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
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const query = statusFilter
          ? `/api/payments/all?limit=50&status=${statusFilter}`
          : "/api/payments/all?limit=50";
        const res = await apiFetch<PaymentsResponse>(query);
        setPayments(res.items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load payments");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [statusFilter]);

  const validRevenue = payments
    .filter((payment) => payment.status === "valid")
    .reduce((sum, payment) => sum + payment.amount, 0);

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
          {payments.length} {payments.length === 1 ? "payment" : "payments"} · Valid revenue ৳{validRevenue}
        </p>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="mt-4 h-10 rounded-sm border border-input bg-background px-3 text-sm"
          aria-label="Filter transactions by status"
        >
          <option value="">All statuses</option>
          <option value="valid">VALID</option>
          <option value="failed">FAILED</option>
          <option value="cancelled">CANCELLED</option>
          <option value="pending">PENDING</option>
          <option value="refund_pending">REFUND PENDING</option>
        </select>
      </div>
      {payments.length === 0 ? (
        <div className="px-6 py-10 text-sm text-muted-foreground">
          No payments recorded yet.
        </div>
      ) : (
        <div className="divide-y divide-border">
          {payments.map((payment, index) => {
            const order = typeof payment.orderId === "object" ? payment.orderId : null;
            const batch = order && typeof order.batchId === "object" ? order.batchId : null;
            const crop = batch && typeof batch.cropId === "object" ? batch.cropId : null;
            return (
              <MotionReveal key={payment._id} delay={Math.min(index, 8) * 0.04}>
              <div key={payment._id} className="px-6 py-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-primary">
                      ৳{payment.amount} {payment.currency}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {payment.cropName ?? crop?.name ?? batch?.code ?? "Harvest"} · {payment.buyerEmail ?? order?.buyerEmail ?? order?.userEmail ?? "Buyer"}
                      {order?.quantityKg ? ` · ${order.quantityKg} kg` : ""}
                    </p>
                    {(payment.operatorEmail || payment.cardType) ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {payment.operatorEmail ?? ""}
                        {payment.cardType ? ` · ${payment.cardType}` : ""}
                      </p>
                    ) : null}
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
                    {payment.status.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                {order?._id ? (
                  <Link
                    href={`/dashboard/user/orders?orderId=${order._id}`}
                    className="mt-3 inline-block text-xs font-medium text-primary underline"
                  >
                    View order
                  </Link>
                ) : null}
              </div>
              </MotionReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
