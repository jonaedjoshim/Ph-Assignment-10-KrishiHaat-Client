"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { districts } from "@/lib/districts";

type Crop = { _id: string; name: string; nameBn?: string; isActive: boolean };
type CropRef = { _id: string; name: string; nameBn?: string };
type Batch = {
  _id: string;
  code: string;
  title?: string;
  cropName?: string;
  category?: string;
  farmName?: string;
  minOrderKg?: number;
  deliveryCharge?: number;
  cropId: CropRef | string;
  district: string;
  location?: string;
  description?: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  harvestDate: string;
  status: "open" | "dispatched" | "delivered" | "cancelled";
};

type ListResponse = { success: boolean; items: Batch[] };
type BatchResponse = { success: boolean; data: Batch };

const statusLabel: Record<Batch["status"], string> = {
  open: "Open",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const nextStatus: Partial<Record<Batch["status"], Batch["status"]>> = {
  open: "dispatched",
  dispatched: "delivered",
};

export function BatchesManager() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmBatch, setConfirmBatch] = useState<{
    batch: Batch;
    action: "delete" | "cancel";
  } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    cropId: "",
    title: "",
    minOrderKg: "5",
    deliveryCharge: "0",
    totalKg: "",
    pricePerKg: "",
    harvestDate: "",
    district: "",
    location: "",
    description: "",
  });

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cropRes, batchRes] = await Promise.all([
        apiFetch<{ success: boolean; data: Crop[] }>("/api/crops"),
        apiFetch<ListResponse>("/api/batches/mine?limit=50"),
      ]);
      setCrops(cropRes.data.filter((crop) => crop.isActive));
      setBatches(batchRes.items);
      setForm((current) =>
        current.cropId || !cropRes.data[0]
          ? current
          : { ...current, cropId: cropRes.data[0]._id },
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load batches");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const setField = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  const resetBatchForm = () => {
    setEditingId(null);
    setForm((current) => ({
      ...current,
      title: "",
      minOrderKg: "5",
      deliveryCharge: "0",
      totalKg: "",
      pricePerKg: "",
      harvestDate: "",
      district: "",
      location: "",
      description: "",
    }));
  };

  const startEdit = (batch: Batch) => {
    setError(null);
    setEditingId(batch._id);
    setForm({
      cropId: typeof batch.cropId === "string" ? batch.cropId : batch.cropId._id,
      title: batch.title ?? "",
      minOrderKg: String(batch.minOrderKg ?? 5),
      deliveryCharge: String(batch.deliveryCharge ?? 0),
      totalKg: String(batch.totalKg),
      pricePerKg: String(batch.pricePerKg),
      harvestDate: batch.harvestDate.slice(0, 10),
      district: batch.district,
      location: batch.location ?? "",
      description: batch.description ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const editableBody = {
        title: form.title,
        minOrderKg: Number(form.minOrderKg),
        deliveryCharge: Number(form.deliveryCharge),
        totalKg: Number(form.totalKg),
        pricePerKg: Number(form.pricePerKg),
        harvestDate: form.harvestDate,
        district: form.district,
        ...(form.location ? { location: form.location } : {}),
        ...(form.description ? { description: form.description } : {}),
      };

      if (editingId) {
        const res = await apiFetch<BatchResponse>(`/api/batches/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(editableBody),
        });
        setBatches((current) =>
          current.map((item) => (item._id === editingId ? res.data : item)),
        );
        resetBatchForm();
        toast.success("Batch updated.");
        return;
      }

      const res = await apiFetch<BatchResponse>("/api/batches", {
        method: "POST",
        body: JSON.stringify({ cropId: form.cropId, ...editableBody }),
      });
      setBatches((current) => [res.data, ...current]);
      resetBatchForm();
      toast.success("Batch created and opened for pre-orders.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not save batch";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (batch: Batch, status: Batch["status"]) => {
    setError(null);
    try {
      const res = await apiFetch<BatchResponse>(`/api/batches/${batch._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setBatches((current) =>
        current.map((item) => (item._id === batch._id ? res.data : item)),
      );
      toast.success(`Batch marked ${status}. Its orders were updated too.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not update status";
      setError(message);
      toast.error(message);
    }
  };

  const deleteBatch = async (batch: Batch) => {
    setError(null);
    try {
      await apiFetch(`/api/batches/${batch._id}`, { method: "DELETE" });
      setBatches((current) => current.filter((item) => item._id !== batch._id));
      toast.success("Batch deleted.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not delete batch";
      setError(message);
      toast.error(message);
    }
  };

  return (
    <div className="grid gap-10 xl:grid-cols-12">
      <section className="xl:col-span-5">
        <div className="border border-border bg-white p-6 sm:p-8">
          <p className="text-label font-semibold tracking-label text-primary uppercase">
            {editingId ? "Edit batch" : "New batch"}
          </p>
          <form className="mt-6 space-y-5" onSubmit={handleCreate}>
            <div className="space-y-2">
              <Label htmlFor="cropId">Crop</Label>
              <select
                id="cropId"
                value={form.cropId}
                onChange={(e) => setField("cropId", e.target.value)}
                className="h-10 w-full rounded-sm border border-input bg-background px-3 text-sm disabled:opacity-60"
                required
                disabled={Boolean(editingId)}
              >
                <option value="">Select crop</option>
                {crops.map((crop) => (
                  <option key={crop._id} value={crop._id}>
                    {crop.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Batch title</Label>
              <Input id="title" value={form.title} onChange={(e) => setField("title", e.target.value)} className="h-10 rounded-sm" placeholder="Rajshahi Himsagar Mango, early harvest" required />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="totalKg">Total kg</Label>
                <Input id="totalKg" type="number" min="1" step="0.5" value={form.totalKg} onChange={(e) => setField("totalKg", e.target.value)} className="h-10 rounded-sm" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pricePerKg">Price per kg (BDT)</Label>
                <Input id="pricePerKg" type="number" min="1" step="1" value={form.pricePerKg} onChange={(e) => setField("pricePerKg", e.target.value)} className="h-10 rounded-sm" required />
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="minOrderKg">Minimum order (kg)</Label>
                <Input id="minOrderKg" type="number" min="1" step="1" value={form.minOrderKg} onChange={(e) => setField("minOrderKg", e.target.value)} className="h-10 rounded-sm" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveryCharge">Delivery charge (BDT)</Label>
                <Input id="deliveryCharge" type="number" min="0" step="1" value={form.deliveryCharge} onChange={(e) => setField("deliveryCharge", e.target.value)} className="h-10 rounded-sm" required />
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="harvestDate">Harvest date</Label>
                <Input id="harvestDate" type="date" min={new Date().toISOString().slice(0, 10)} value={form.harvestDate} onChange={(e) => setField("harvestDate", e.target.value)} className="h-10 rounded-sm" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="district">District</Label>
                <select id="district" value={form.district} onChange={(e) => setField("district", e.target.value)} className="h-10 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground" required>
                  <option value="">Select district</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location (optional)</Label>
              <Input id="location" value={form.location} onChange={(e) => setField("location", e.target.value)} className="h-10 rounded-sm" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Input id="description" value={form.description} onChange={(e) => setField("description", e.target.value)} className="h-10 rounded-sm" />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saving} className="rounded-sm">
                {saving ? "Saving..." : editingId ? "Save changes" : "Create batch"}
              </Button>
              {editingId ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  className="rounded-sm"
                  onClick={resetBatchForm}
                >
                  Cancel edit
                </Button>
              ) : null}
            </div>
            <p className="text-xs leading-6 text-muted-foreground">
              Only verified operator accounts can create batches.
            </p>
          </form>
        </div>
      </section>

      <section className="xl:col-span-7">
        <div className="border border-border bg-white">
          <div className="border-b border-border px-6 py-5">
            <p className="font-heading text-2xl text-primary">My batches</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading ? "Loading..." : `${batches.length} batches`}
            </p>
          </div>
          {loading ? (
            <div className="px-6 py-10 text-sm text-muted-foreground">Loading batches...</div>
          ) : batches.length === 0 ? (
            <div className="px-6 py-10 text-sm text-muted-foreground">No batches yet.</div>
          ) : (
            <div className="divide-y divide-border">
              {batches.map((batch) => {
                const crop = typeof batch.cropId === "string" ? null : batch.cropId;
                const next = nextStatus[batch.status];
                return (
                  <div key={batch._id} className="px-6 py-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-medium text-primary">
                          {batch.title ?? crop?.name ?? "Harvest"} · {batch.district}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {batch.cropName ?? crop?.name ?? "Harvest"}
                          {batch.category ? ` · ${batch.category}` : ""}
                          {batch.farmName ? ` · ${batch.farmName}` : ""}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {batch.code} · ৳{batch.pricePerKg}/kg · {batch.availableKg}/{batch.totalKg} kg left
                        </p>
                        <p className="mt-2 text-xs tracking-meta text-muted-foreground uppercase">
                          {statusLabel[batch.status]}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline" size="sm" className="rounded-sm">
                          <Link href={`/dashboard/operator/my-batches/${batch._id}`}>View orders</Link>
                        </Button>
                        {next ? (
                          <Button type="button" variant="outline" size="sm" className="rounded-sm" onClick={() => void changeStatus(batch, next)}>
                            Mark {statusLabel[next].toLowerCase()}
                          </Button>
                        ) : null}
                        {batch.status === "open" ? (
                          <>
                            <Button type="button" variant="outline" size="sm" className="rounded-sm" onClick={() => startEdit(batch)}>
                              Edit
                            </Button>
                            <Button type="button" variant="outline" size="sm" className="rounded-sm text-destructive hover:text-destructive" onClick={() => setConfirmBatch({ batch, action: "cancel" })}>
                              Cancel batch
                            </Button>
                            <Button type="button" variant="ghost" size="sm" className="rounded-sm text-destructive hover:text-destructive" onClick={() => setConfirmBatch({ batch, action: "delete" })}>
                              Delete
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Dialog
        open={confirmBatch !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmBatch(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {confirmBatch?.action === "cancel" ? "Cancel this batch?" : "Delete this batch?"}
            </DialogTitle>
            <DialogDescription>
              {confirmBatch?.action === "cancel"
                ? "This harvest will be cancelled. All paid orders become Refund Pending. This cannot be undone."
                : "This batch will be permanently deleted. This cannot be undone."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-sm"
              onClick={() => setConfirmBatch(null)}
            >
              Keep batch
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="rounded-sm"
              onClick={() => {
                if (!confirmBatch) return;
                const { batch, action } = confirmBatch;
                setConfirmBatch(null);
                if (action === "cancel") {
                  void changeStatus(batch, "cancelled");
                } else {
                  void deleteBatch(batch);
                }
              }}
            >
              {confirmBatch?.action === "cancel" ? "Cancel batch" : "Delete batch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
