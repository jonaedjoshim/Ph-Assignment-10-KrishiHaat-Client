import { redirect } from "next/navigation";

import { requireSession } from "@/lib/session";

import { AllBatches } from "./all-batches";

export default async function AdminBatchesPage() {
  const session = await requireSession("/dashboard/all-batches");
  if ((session.user.role ?? "user") !== "admin") redirect("/dashboard");

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Admin · batches
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Every harvest.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        All batches across farmer groups, with status and remaining stock.
      </p>
      <div className="mt-10">
        <AllBatches />
      </div>
    </div>
  );
}
