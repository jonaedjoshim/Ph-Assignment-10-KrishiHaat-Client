import { redirect } from "next/navigation";

import { requireSession, roleHome } from "@/lib/session";

import { AdminOverview } from "@/components/dashboard/admin-overview";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Platform analytics — users, operators, batches and valid revenue by crop category.",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function AdminDashboardPage() {
  const session = await requireSession("/dashboard/admin");
  const role = session.user.role ?? "user";
  if (role !== "admin") redirect(roleHome(role));

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Admin · Overview
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Platform at a glance.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Users, farmer groups, harvest batches and valid revenue — straight from
        MongoDB aggregation.
      </p>
      <div className="mt-10">
        <AdminOverview />
      </div>
    </div>
  );
}
