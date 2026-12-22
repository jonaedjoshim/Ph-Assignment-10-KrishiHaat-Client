import { redirect } from "next/navigation";

import { requireSession, roleHome } from "@/lib/session";

import { UserOverview } from "@/components/dashboard/user-overview";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Dashboard",
  description: "Your KrishiHaat buyer overview — orders, kilograms purchased and total spent.",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function UserDashboardPage() {
  const session = await requireSession("/dashboard/user");
  const role = session.user.role ?? "user";
  if (role !== "user") redirect(roleHome(role));

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Buyer · Overview
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Welcome, {session.user.name?.split(" ")[0] ?? "there"}.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Your pre-orders, harvest kilograms and payments in one place.
      </p>
      <div className="mt-10">
        <UserOverview />
      </div>
    </div>
  );
}
