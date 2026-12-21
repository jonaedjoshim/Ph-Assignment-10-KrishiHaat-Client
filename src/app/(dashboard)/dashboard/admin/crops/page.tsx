import { redirect } from "next/navigation";

import { requireSession, roleHome } from "@/lib/session";

import { CropsManager } from "@/components/dashboard/crops-manager";

export const instant = false;

export default async function AdminCropsPage() {
  const session = await requireSession("/dashboard/admin/crops");
  const role = session.user.role ?? "user";
  if (role !== "admin") redirect(roleHome(role));

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Admin · Crops
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        The crop catalog.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Master data that farmer groups build harvest batches from. Inactive
        crops cannot be used for new batches.
      </p>
      <div className="mt-10">
        <CropsManager />
      </div>
    </div>
  );
}
