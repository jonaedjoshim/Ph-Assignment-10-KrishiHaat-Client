import { redirect } from "next/navigation";

import { requireSession, roleHome } from "@/lib/session";

import { BatchesManager } from "@/components/dashboard/batches-manager";

export const instant = false;

export default async function AddBatchPage() {
  const session = await requireSession("/dashboard/operator/add-batch");
  const role = session.user.role ?? "user";
  if (role !== "operator") redirect(roleHome(role));

  if (!session.user.isVerified) {
    return (
      <div>
        <p className="text-label font-semibold tracking-label text-primary uppercase">
          Farmer group · Add batch
        </p>
        <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
          Almost there.
        </h1>
        <div className="mt-8 border-l-4 border-accent bg-white px-6 py-5">
          <p className="font-medium text-primary">
            Your account is waiting for admin verification. You can create
            batches after you are verified.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Farmer group · Add batch
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        New harvest batch.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Pick an active crop, set the harvest size and price — buyers can
        pre-order as soon as it opens.
      </p>
      <div className="mt-10">
        <BatchesManager />
      </div>
    </div>
  );
}
