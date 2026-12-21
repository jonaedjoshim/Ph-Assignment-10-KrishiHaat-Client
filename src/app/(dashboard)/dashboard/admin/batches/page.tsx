import { redirect } from "next/navigation";

import { requireSession, roleHome } from "@/lib/session";

import { AllBatches } from "@/components/dashboard/all-batches";

export const instant = false;

export default async function AdminBatchesPage() {
  const session = await requireSession("/dashboard/admin/batches");
  const role = session.user.role ?? "user";
  if (role !== "admin") redirect(roleHome(role));

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Admin · Batches
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Every harvest batch.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Read-only view of all batches with operator, crop, harvest date and
        sold stock.
      </p>
      <div className="mt-10">
        <AllBatches />
      </div>
    </div>
  );
}
