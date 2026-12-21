import { redirect } from "next/navigation";

import { requireSession, roleHome } from "@/lib/session";

import { UsersManager } from "@/components/dashboard/users-manager";

export const instant = false;

export default async function AdminUsersPageRoute() {
  const session = await requireSession("/dashboard/admin/users");
  const role = session.user.role ?? "user";
  if (role !== "admin") redirect(roleHome(role));

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Admin · Users
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        People on KrishiHaat.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Verify farmer groups so they can open harvest batches. Buyers and
        admins are shown for reference.
      </p>
      <div className="mt-10">
        <UsersManager />
      </div>
    </div>
  );
}
