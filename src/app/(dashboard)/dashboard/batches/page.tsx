import { redirect } from "next/navigation";

import { requireSession } from "@/lib/session";

import { BatchesManager } from "./batches-manager";

export default async function DashboardBatchesPage() {
  const session = await requireSession("/dashboard/batches");
  const role = session.user.role ?? "user";
  if (role !== "operator") redirect("/dashboard");

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Operator · batches
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        My harvest batches.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Open a batch, set price per kilo, and move it from open to dispatched to
        delivered.
      </p>
      <div className="mt-10">
        <BatchesManager />
      </div>
    </div>
  );
}
