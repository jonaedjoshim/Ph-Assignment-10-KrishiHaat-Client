import { redirect } from "next/navigation";

import { requireSession } from "@/lib/session";

import { BatchOrders } from "./batch-orders";

export default async function DashboardOrdersPage() {
  const session = await requireSession("/dashboard/orders");
  if ((session.user.role ?? "user") !== "operator") redirect("/dashboard");

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Operator · orders
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Orders for your batches.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Pick a harvest batch to see who reserved it, how much, and whether payment cleared.
      </p>
      <div className="mt-10">
        <BatchOrders />
      </div>
    </div>
  );
}
