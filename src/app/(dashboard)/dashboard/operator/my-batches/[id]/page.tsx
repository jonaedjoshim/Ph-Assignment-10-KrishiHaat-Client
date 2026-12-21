import { redirect } from "next/navigation";

import { requireSession, roleHome } from "@/lib/session";

import { BatchOrders } from "@/components/dashboard/batch-orders";

export const instant = false;

export default async function BatchOrdersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession(`/dashboard/operator/my-batches/${id}`);
  const role = session.user.role ?? "user";
  if (role !== "operator") redirect(roleHome(role));

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Farmer group · Batch orders
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Buyers of this batch.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Who ordered, how much, and where to deliver — with totals for this
        batch on top.
      </p>
      <div className="mt-10">
        <BatchOrders initialBatchId={id} />
      </div>
    </div>
  );
}
