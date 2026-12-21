import { redirect } from "next/navigation";

import { OrdersList } from "@/components/dashboard/orders-list";
import { requireSession, roleHome } from "@/lib/session";

export const instant = false;

export default async function UserOrdersPage() {
  const session = await requireSession("/dashboard/user/orders");
  const role = session.user.role ?? "user";
  if (role !== "user") redirect(roleHome(role));

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Buyer · Orders
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        My orders.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Every pre-order you have placed, from pending payment to delivered
        harvest.
      </p>
      <div className="mt-10">
        <OrdersList />
      </div>
    </div>
  );
}
