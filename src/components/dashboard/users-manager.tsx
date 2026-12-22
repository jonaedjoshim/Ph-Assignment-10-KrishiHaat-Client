"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

type AppUser = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "user" | "operator" | "admin";
  phone?: string;
  district?: string;
  farmName?: string;
  isVerified?: boolean;
  createdAt: string;
};

type UsersResponse = {
  success: boolean;
  items: AppUser[];
  total: number;
};

const roleBadgeClass: Record<AppUser["role"], string> = {
  user: "border-primary/30 bg-sage text-primary",
  operator: "border-accent bg-accent/10 text-primary",
  admin: "border-primary bg-primary text-white",
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export function UsersManager() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const query = roleFilter
          ? `/api/users?limit=50&role=${roleFilter}`
          : "/api/users?limit=50";
        const res = await apiFetch<UsersResponse>(query);
        setUsers(res.items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load users");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [roleFilter]);

  const toggleVerification = async (user: AppUser) => {
    setSavingId(user._id);
    setError(null);
    try {
      const res = await apiFetch<{ success: boolean; data: AppUser }>(
        `/api/users/${user._id}/verify`,
        {
          method: "PATCH",
          body: JSON.stringify({ isVerified: !user.isVerified }),
        },
      );
      setUsers((current) =>
        current.map((item) => (item._id === user._id ? res.data : item)),
      );
      toast.success(
        res.data.isVerified
          ? `${res.data.name} is now verified.`
          : `${res.data.name} verification removed.`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not update user";
      setError(message);
      toast.error(message);
    } finally {
      setSavingId(null);
    }
  };

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading users...</p>;
  }

  return (
    <div className="border border-border bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-5">
        <div>
          <p className="font-heading text-2xl text-primary">Accounts</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {`${users.length} ${users.length === 1 ? "user" : "users"}`}
          </p>
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="h-10 rounded-sm border border-input bg-background px-3 text-sm"
          aria-label="Filter users by role"
        >
          <option value="">All roles</option>
          <option value="user">User</option>
          <option value="operator">Operator</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      {error ? (
        <div className="px-6 py-6">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      ) : null}
      {!loading && users.length === 0 ? (
        <div className="px-6 py-10 text-sm text-muted-foreground">
          No users match this filter yet.
        </div>
      ) : (
        <div className="divide-y divide-border">
          {users.map((user) => {
            const meta = [
              user.farmName,
              user.district,
              user.phone,
              user.createdAt ? `Joined ${formatDate(user.createdAt)}` : null,
            ].filter(Boolean);
            return (
              <div
                key={user._id}
                className="flex flex-wrap items-center gap-4 px-6 py-5"
              >
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt=""
                    className="size-11 shrink-0 rounded-full object-cover ring-2 ring-sage"
                  />
                ) : (
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white ring-2 ring-sage">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-primary">{user.name}</p>
                    <span
                      className={`border px-2 py-0.5 text-xs tracking-meta uppercase ${roleBadgeClass[user.role]}`}
                    >
                      {user.role}
                    </span>
                    {user.role === "operator" ? (
                      <span
                        className={`inline-flex items-center gap-1 border px-2 py-0.5 text-xs tracking-meta uppercase ${
                          user.isVerified
                            ? "border-primary/30 bg-sage text-primary"
                            : "border-accent bg-accent/10 text-primary"
                        }`}
                      >
                        {user.isVerified ? (
                          <>
                            <Check className="size-3" /> verified
                          </>
                        ) : (
                          "unverified"
                        )}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {user.email}
                  </p>
                  <p className="mt-1 text-xs tracking-meta text-muted-foreground uppercase">
                    {meta.length
                      ? meta.join(" · ")
                      : "No farm, district or phone added yet"}
                  </p>
                </div>
                {user.role === "operator" ? (
                  <Button
                    type="button"
                    variant={user.isVerified ? "outline" : "default"}
                    size="sm"
                    disabled={savingId === user._id}
                    className="shrink-0 rounded-sm"
                    onClick={() => void toggleVerification(user)}
                  >
                    {savingId === user._id
                      ? "Saving..."
                      : user.isVerified
                        ? "Unverify"
                        : "Verify"}
                  </Button>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
