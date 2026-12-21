import { redirect } from "next/navigation";

import { requireSession, roleHome } from "@/lib/session";

import { UserPayments } from "@/components/dashboard/user-payments";

export const instant = false;

export default async function UserPaymentsPage() {
  const session = await requireSession("/dashboard/user/payments");
  const role = session.user.role ?? "user";
  if (role !== "user") redirect(roleHome(role));

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Buyer · Payments
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Payment history.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Every SSLCommerz attempt for your pre-orders — valid, failed or
        cancelled.
      </p>
      <div className="mt-10">
        <UserPayments />
      </div>
    </div>
  );
}
