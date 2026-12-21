"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { districts } from "@/lib/districts";

export function ProfileForm() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const role = (user as { role?: string } | undefined)?.role ?? "user";
  const isOperator = role === "operator";

  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const extra = user as unknown as Record<string, unknown>;
    setName(user.name ?? "");
    setImage(user.image ?? "");
    setPhone(String(extra.phone ?? ""));
    setDistrict(String(extra.district ?? ""));
    setAddress(String(extra.address ?? ""));
    setFarmName(String(extra.farmName ?? ""));
    // Sync once when the session first loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);

    const { error } = await authClient.updateUser({
      name: name.trim(),
      image: image.trim() || undefined,
      phone: phone.trim(),
      district: district.trim(),
      address: address.trim(),
      ...(isOperator ? { farmName: farmName.trim() } : {}),
    });

    setSaving(false);
    if (error) {
      const message = error.message ?? "Could not update your profile.";
      setMessage(message);
      toast.error(message);
      return;
    }
    setMessage("Profile saved.");
    toast.success("Profile saved.");
    router.refresh();
  };

  if (!user) {
    return <p className="text-sm text-muted-foreground">Loading your profile…</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-5 border border-border bg-white p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={user.email} readOnly className="h-10 rounded-sm" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="role">Role</Label>
          <Input id="role" value={role} readOnly className="h-10 rounded-sm capitalize" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="h-10 rounded-sm" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="image">Photo URL</Label>
        <Input id="image" value={image} onChange={(e) => setImage(e.target.value)} className="h-10 rounded-sm" placeholder="https://…" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-10 rounded-sm" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="district">District</Label>
          <select id="district" value={district} onChange={(e) => setDistrict(e.target.value)} className="h-10 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground">
            <option value="">Select district</option>
            {district && !(districts as readonly string[]).includes(district) ? (
              <option value={district}>{district}</option>
            ) : null}
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input id="address" value={address} onChange={(e) => setAddress(e.target.value)} className="h-10 rounded-sm" />
      </div>
      {isOperator ? (
        <div className="space-y-2">
          <Label htmlFor="farmName">Farm / group name</Label>
          <Input id="farmName" value={farmName} onChange={(e) => setFarmName(e.target.value)} className="h-10 rounded-sm" />
        </div>
      ) : null}
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit" disabled={saving} size="sm" className="rounded-sm">
        {saving ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
