import Link from "next/link";

import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/session";

import { OrdersList } from "./orders-list";

export default async function OrdersPage() {
  await requireSession("/orders");

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        My orders
      </p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-4xl tracking-heading text-primary sm:text-5xl">
            Your reservations.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
            Every pre-order, its payment status, and the harvest it belongs to.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="rounded-sm">
          <Link href="/batches">Browse harvests</Link>
        </Button>
      </div>
      <div className="mt-10">
        <OrdersList />
      </div>
    </div>
  );
}
