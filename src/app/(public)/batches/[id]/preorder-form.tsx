"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import type { AppRole } from "@/lib/session";

type Props = {
  batchId: string;
  pricePerKg: number;
  availableKg: number;
  isLoggedIn: boolean;
  role: AppRole | null;
};

export function PreorderForm({
  batchId,
  pricePerKg,
  availableKg,
  isLoggedIn,
  role,
}: Props) {
  const [quantityKg, setQuantityKg] = useState("1");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const qty = Number(quantityKg);
  const total =
    Number.isFinite(qty) && qty > 0 ? Math.round(qty * pricePerKg * 100) / 100 : 0;

  if (!isLoggedIn) {
    return (
      <div className="mt-10 border-t border-border pt-8">
        <Button asChild size="lg" className="rounded-sm px-7">
          <Link href={`/login?callback=/batches/${batchId}`}>Log in to pre-order</Link>
        </Button>
        <p className="mt-4 max-w-sm text-xs leading-6 text-muted-foreground">
          Pre-order and payment will be available after login. Stock is reserved only after a validated payment.
        </p>
      </div>
    );
  }

  if (role !== "user") {
    return (
      <div className="mt-10 border-t border-border pt-8">
        <p className="text-sm text-muted-foreground">
          Pre-orders are available from a buyer account.
        </p>
      </div>
    );
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!Number.isFinite(qty) || qty <= 0) {
      setError("Enter a valid quantity.");
      return;
    }
    if (qty > availableKg) {
      setError("Quantity exceeds available stock.");
      return;
    }

    setLoading(true);
    try {
      const orderRes = await apiFetch<{ success: boolean; data: { _id: string } }>(
        "/api/orders",
        {
          method: "POST",
          body: JSON.stringify({
            batchId,
            quantityKg: qty,
            ...(phone.trim() ? { phone: phone.trim() } : {}),
          }),
        },
      );

      const payRes = await apiFetch<{
        success: boolean;
        data: { gatewayUrl: string };
      }>("/api/payments/init", {
        method: "POST",
        body: JSON.stringify({ orderId: orderRes.data._id }),
      });

      window.location.href = payRes.data.gatewayUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start payment");
      setLoading(false);
    }
  };

  return (
    <div className="mt-10 border-t border-border pt-8">
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Reserve this harvest
      </p>
      <form className="mt-5 space-y-5" onSubmit={submit}>
        <div className="space-y-2">
          <Label htmlFor="quantityKg">Quantity (kg)</Label>
          <Input
            id="quantityKg"
            type="number"
            min="0.5"
            step="0.5"
            max={availableKg}
            value={quantityKg}
            onChange={(e) => setQuantityKg(e.target.value)}
            className="h-10 max-w-48 rounded-sm"
            required
          />
          <p className="text-xs text-muted-foreground">
            Total: <span className="font-medium text-primary">৳{total}</span> ({pricePerKg}/kg)
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone (optional)</Label>
          <Input
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-10 max-w-sm rounded-sm"
            placeholder="01XXXXXXXXX"
          />
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" size="lg" disabled={loading || availableKg <= 0} className="rounded-sm px-7">
          {loading ? "Redirecting..." : "Pre-order & pay"}
        </Button>
        <p className="max-w-sm text-xs leading-6 text-muted-foreground">
          You will be redirected to SSLCommerz. Stock is reserved only after a validated payment.
        </p>
      </form>
    </div>
  );
}
