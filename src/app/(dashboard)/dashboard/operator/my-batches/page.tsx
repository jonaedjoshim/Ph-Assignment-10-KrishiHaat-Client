import { redirect } from "next/navigation";

import { requireSession, roleHome } from "@/lib/session";

import { BatchesManager } from "@/components/dashboard/batches-manager";

export const instant = false;

export default async function MyBatchesPage() {
  const session = await requireSession("/dashboard/operator/my-batches");
  const role = session.user.role ?? "user";
  if (role !== "operator") redirect(roleHome(role));

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Farmer group · My batches
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        My harvest batches.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Move each batch from open to dispatched to delivered — its orders
        follow along.
      </p>
      <div className="mt-10">
        <BatchesManager />
      </div>
    </div>
  );
}
