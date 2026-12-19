import { redirect } from "next/navigation";

import { requireSession } from "@/lib/session";

import { CropsManager } from "./crops-manager";

export default async function CropsPage() {
  const session = await requireSession("/dashboard/crops");
  if ((session.user.role ?? "user") !== "admin") redirect("/dashboard");

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Admin · crops
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Crop catalog.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Add and manage crops that farmer groups can list as harvest batches.
      </p>
      <div className="mt-10">
        <CropsManager />
      </div>
    </div>
  );
}
