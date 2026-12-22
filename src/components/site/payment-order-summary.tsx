"use client";

import { useEffect, useState } from "react";

import { apiFetch } from "@/lib/api";

type Order = {
  _id: string;
  tranId?: string;
  batchTitle?: string;
  cropName?: string;
  quantityKg: number;
  pricePerKg?: number;
  deliveryCharge?: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
};

export function PaymentOrderSummary({
  orderId,
  tranId,
}: {
  orderId?: string;
  tranId?: string;
}) {
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    apiFetch<{ success: boolean; items: Order[] }>(
      "/api/orders/my?limit=50",
    )
      .then((res) => {
        const found =
          res.items.find((item) => item._id === orderId) ??
          res.items.find((item) => tranId && item.tranId === tranId) ??
          null;
        setOrder(found);
      })
      .catch(() => setOrder(null));
  }, [orderId, tranId]);

  if (!order) return null;

  const rows: [string, string][] = [
    ["Batch", order.batchTitle ?? order.cropName ?? "Harvest pre-order"],
    ["Quantity", `${order.quantityKg} kg`],
    ...(order.pricePerKg
      ? [["Price per kg", `৳${order.pricePerKg}`] as [string, string]]
      : []),
    ["Amount paid", `৳${order.totalAmount}`],
    ["Order status", order.status],
    ["Payment status", order.paymentStatus],
  ];

  return (
    <dl className="mt-8 space-y-2 border-t border-border pt-6 text-sm">
      {rows.map(([label, value]) => (
        <div key={label} className="flex gap-3">
          <dt className="w-32 shrink-0 text-muted-foreground">{label}</dt>
          <dd className="font-medium text-primary">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
