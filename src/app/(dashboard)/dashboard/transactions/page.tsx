import { redirect } from "next/navigation";

import { requireSession } from "@/lib/session";

import { Transactions } from "./transactions";

export default async function AdminTransactionsPage() {
  const session = await requireSession("/dashboard/transactions");
  if ((session.user.role ?? "user") !== "admin") redirect("/dashboard");

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        Admin · transactions
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Every payment.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Gateway transaction ids, amounts and validation status across all harvest orders.
      </p>
      <div className="mt-10">
        <Transactions />
      </div>
    </div>
  );
}
