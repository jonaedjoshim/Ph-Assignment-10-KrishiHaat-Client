import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { requireSession, roleHome } from "@/lib/session";

import { OperatorOverview } from "@/components/dashboard/operator-overview";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Farmer Dashboard",
  description: "Farmer group overview — batches, kilograms sold and revenue from pre-orders.",
  robots: { index: false, follow: false },
};

export const instant = false;

export default async function OperatorDashboardPage() {
  const session = await requireSession("/dashboard/operator");
  const role = session.user.role ?? "user";
  if (role !== "operator") redirect(roleHome(role));

  const verified = Boolean(session.user.isVerified);

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Farmer group · Overview
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Welcome, {session.user.name?.split(" ")[0] ?? "there"}.
      </h1>
      {!verified ? (
        <div className="mt-8 border-l-4 border-accent bg-white px-6 py-5">
          <p className="font-medium text-primary">
            Your account is waiting for admin verification. You can create
            batches after you are verified.
          </p>
        </div>
      ) : null}
      <div className="mt-10">
        <OperatorOverview />
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="sm" className="rounded-sm">
          <Link href="/dashboard/operator/add-batch">Add a batch</Link>
        </Button>
        <Button asChild variant="outline" size="sm" className="rounded-sm">
          <Link href="/dashboard/operator/my-batches">My batches</Link>
        </Button>
      </div>
    </div>
  );
}
