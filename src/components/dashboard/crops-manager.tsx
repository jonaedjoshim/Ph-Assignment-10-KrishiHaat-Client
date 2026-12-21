"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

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

type Crop = {
  _id: string;
  name: string;
  nameBn?: string;
  category: string;
  season?: string;
  image?: string;
  description?: string;
  isActive: boolean;
};

const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

type CropsResponse = { success: boolean; data: Crop[] };
type CropResponse = { success: boolean; data: Crop; message?: string };

export function CropsManager() {
  const [crops, setCrops] = useState<Crop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmCrop, setConfirmCrop] = useState<Crop | null>(null);
  const [form, setForm] = useState({
    name: "",
    nameBn: "",
    category: "Vegetable",
    season: "",
    image: "",
    description: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const resetCropForm = () => {
    setEditingId(null);
    setForm({ name: "", nameBn: "", category: "Vegetable", season: "", image: "", description: "" });
  };

  const startEdit = (crop: Crop) => {
    setError(null);
    setEditingId(crop._id);
    setForm({
      name: crop.name,
      nameBn: crop.nameBn ?? "",
      category: crop.category,
      season: crop.season ?? "",
      image: crop.image ?? "",
      description: crop.description ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<CropsResponse>("/api/crops/admin");
      setCrops(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load crops");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        const res = await apiFetch<CropResponse>(`/api/crops/${editingId}`, {
          method: "PATCH",
          body: JSON.stringify(form),
        });
        setCrops((current) =>
          current.map((item) => (item._id === editingId ? res.data : item)),
        );
        resetCropForm();
        toast.success(`Crop "${res.data.name}" updated.`);
        return;
      }

      const res = await apiFetch<CropResponse>("/api/crops", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setCrops((current) =>
        [...current, res.data].sort((a, b) => a.name.localeCompare(b.name)),
      );
      resetCropForm();
      toast.success(`Crop "${res.data.name}" added.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not create crop";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (crop: Crop) => {
    setError(null);
    try {
      const res = await apiFetch<CropResponse>(`/api/crops/${crop._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !crop.isActive }),
      });
      setCrops((current) =>
        current.map((item) => (item._id === crop._id ? res.data : item)),
      );
      toast.success(res.data.isActive ? `"${res.data.name}" activated.` : `"${res.data.name}" deactivated.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not update crop";
      setError(message);
      toast.error(message);
    }
  };

  const removeCrop = async (crop: Crop) => {
    setError(null);
    try {
      const res = await apiFetch<CropResponse>(`/api/crops/${crop._id}`, {
        method: "DELETE",
      });
      setCrops((current) => {
        const deactivated = res.message?.includes("deactivated");
        if (deactivated) {
          return current.map((item) => (item._id === crop._id ? res.data : item));
        }
        return current.filter((item) => item._id !== crop._id);
      });
      toast.success(
        res.message?.includes("deactivated")
          ? `"${crop.name}" is used by a batch, so it was deactivated instead of deleted.`
          : `"${crop.name}" deleted.`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not delete crop";
      setError(message);
      toast.error(message);
    }
  };

  return (
    <div className="grid gap-10 xl:grid-cols-12">
      <section className="xl:col-span-4">
        <div className="border border-border bg-white p-6 sm:p-8">
          <p className="text-label font-semibold tracking-label text-primary uppercase">
            {editingId ? "Edit crop" : "Add crop"}
          </p>
          <form className="mt-6 space-y-5" onSubmit={handleCreate}>
            <div className="space-y-2">
              <Label htmlFor="name">Name (English)</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm((c) => ({ ...c, name: e.target.value }))}
                className="h-10 rounded-sm"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nameBn">Name (Bangla)</Label>
              <Input
                id="nameBn"
                value={form.nameBn}
                onChange={(e) => setForm((c) => ({ ...c, nameBn: e.target.value }))}
                className="h-10 rounded-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm((c) => ({ ...c, category: e.target.value }))}
                className="h-10 w-full rounded-sm border border-input bg-background px-3 text-sm"
              >
                {CROP_CATEGORIES.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="season">Season (optional)</Label>
              <Input
                id="season"
                value={form.season}
                onChange={(e) => setForm((c) => ({ ...c, season: e.target.value }))}
                className="h-10 rounded-sm"
                placeholder="May to July"
              />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <div className="space-y-2">
              <Label htmlFor="image">Image URL (optional)</Label>
              <Input
                id="image"
                value={form.image}
                onChange={(e) => setForm((c) => ({ ...c, image: e.target.value }))}
                className="h-10 rounded-sm"
                placeholder="https://…"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Input
                id="description"
                value={form.description}
                onChange={(e) => setForm((c) => ({ ...c, description: e.target.value }))}
                className="h-10 rounded-sm"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saving} className="rounded-sm">
                {saving ? "Saving..." : editingId ? "Save changes" : "Add crop"}
              </Button>
              {editingId ? (
                <Button type="button" variant="outline" disabled={saving} className="rounded-sm" onClick={resetCropForm}>
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </div>
      </section>

      <section className="xl:col-span-8">
        <div className="border border-border bg-white">
          <div className="border-b border-border px-6 py-5">
            <p className="font-heading text-2xl text-primary">Crop catalog</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {loading ? "Loading..." : `${crops.length} crops`}
            </p>
          </div>

          {loading ? (
            <div className="px-6 py-10 text-sm text-muted-foreground">Loading crops...</div>
          ) : crops.length === 0 ? (
            <div className="px-6 py-10 text-sm text-muted-foreground">No crops yet.</div>
          ) : (
            <div className="divide-y divide-border">
              {crops.map((crop) => (
                <div
                  key={crop._id}
                  className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <p className="font-medium text-primary">{crop.name}</p>
                      {!crop.isActive ? (
                        <span className="text-label tracking-label text-muted-foreground uppercase">
                          inactive
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {crop.nameBn ? `${crop.nameBn} · ` : ""}
                      {crop.category}
                      {crop.season ? ` · ${crop.season}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-sm"
                      onClick={() => startEdit(crop)}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-sm"
                      onClick={() => void toggleActive(crop)}
                    >
                      {crop.isActive ? "Deactivate" : "Activate"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="rounded-sm text-destructive hover:text-destructive"
                      onClick={() => setConfirmCrop(crop)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Dialog
        open={confirmCrop !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmCrop(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this crop?</DialogTitle>
            <DialogDescription>
              {confirmCrop
                ? `"${confirmCrop.name}" will be deleted. If any batch uses it, it will be deactivated instead so batch history stays intact.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-sm"
              onClick={() => setConfirmCrop(null)}
            >
              Keep crop
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="rounded-sm"
              onClick={() => {
                if (!confirmCrop) return;
                const crop = confirmCrop;
                setConfirmCrop(null);
                void removeCrop(crop);
              }}
            >
              Delete crop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
