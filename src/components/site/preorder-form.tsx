"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { districts } from "@/lib/districts";
import type { AppRole } from "@/lib/session";

type Props = {
  batchId: string;
  pricePerKg: number;
  availableKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  harvestDate: string;
  isLoggedIn: boolean;
  role: AppRole | null;
  userName?: string;
  userEmail?: string;
};

export function PreorderForm({
  batchId,
  pricePerKg,
  availableKg,
  minOrderKg,
  deliveryCharge,
  harvestDate,
  isLoggedIn,
  role,
  userName,
  userEmail,
}: Props) {
  const [quantityKg, setQuantityKg] = useState(String(minOrderKg));
  const [phone, setPhone] = useState("");
  const [deliveryDistrict, setDeliveryDistrict] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const qty = Number(quantityKg);
  const subtotal =
    Number.isFinite(qty) && qty > 0
      ? Math.round(qty * pricePerKg * 100) / 100
      : 0;
  const total = Math.round((subtotal + deliveryCharge) * 100) / 100;
  const soldOut = availableKg <= 0;
  const harvestPassed = new Date(harvestDate).getTime() < Date.now();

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
          Only buyers can place orders.
        </p>
      </div>
    );
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!Number.isFinite(qty) || !Number.isInteger(qty)) {
      setError("Enter a whole number of kilograms.");
      return;
    }
    if (qty < minOrderKg) {
      setError(`Minimum order is ${minOrderKg} kg.`);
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
            phone: phone.trim(),
            deliveryDistrict: deliveryDistrict.trim(),
            deliveryAddress: deliveryAddress.trim(),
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
      const message = err instanceof Error ? err.message : "Could not start payment";
      setError(message);
      toast.error(message);
      setLoading(false);
    }
  };

  return (
    <div className="mt-10 border-t border-border pt-8">
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Reserve this harvest
      </p>
      {soldOut ? (
        <p className="mt-4 text-sm font-medium text-destructive">Sold out — this batch cannot be ordered.</p>
      ) : harvestPassed ? (
        <p className="mt-4 text-sm font-medium text-destructive">Harvest date has passed — ordering is closed.</p>
      ) : null}
      <form className="mt-5 space-y-5" onSubmit={submit}>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="buyerName">Name</Label>
            <Input id="buyerName" value={userName ?? ""} readOnly className="h-10 rounded-sm" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buyerEmail">Email</Label>
            <Input id="buyerEmail" value={userEmail ?? ""} readOnly className="h-10 rounded-sm" />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-10 rounded-sm"
              placeholder="01XXXXXXXXX"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deliveryDistrict">Delivery district</Label>
            <select
              id="deliveryDistrict"
              value={deliveryDistrict}
              onChange={(e) => setDeliveryDistrict(e.target.value)}
              className="h-10 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground"
              required
            >
              <option value="">Select district</option>
              {districts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="deliveryAddress">Delivery address</Label>
          <Input
            id="deliveryAddress"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            className="h-10 rounded-sm"
            placeholder="House, road, area"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="quantityKg">Quantity (kg)</Label>
          <Input
            id="quantityKg"
            type="number"
            min={minOrderKg}
            step="1"
            max={availableKg}
            value={quantityKg}
            onChange={(e) => setQuantityKg(e.target.value)}
            className="h-10 max-w-48 rounded-sm"
            required
          />
          <p className="text-xs leading-5 text-muted-foreground">
            {qty} kg × ৳{pricePerKg} = ৳{subtotal}
            {deliveryCharge > 0 ? ` + ৳${deliveryCharge} delivery` : ""} ={" "}
            <span className="font-medium text-primary">৳{total}</span>
            {" · "}Minimum order {minOrderKg} kg
          </p>
        </div>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" size="lg" disabled={loading || soldOut || harvestPassed} className="rounded-sm px-7">
          {loading ? "Redirecting..." : "Pre-order & pay"}
        </Button>
        <p className="max-w-sm text-xs leading-6 text-muted-foreground">
          You will be redirected to SSLCommerz. Stock is reserved only after a validated payment.
        </p>
      </form>
    </div>
  );
}
