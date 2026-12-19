import { requireSession } from "@/lib/session";

export default async function OrdersPage() {
  const session = await requireSession("/orders");

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        My orders
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Your reservations.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Signed in as {session.user.email}. Order history and payment status will
        appear here next.
      </p>

      <div className="mt-10 border-l-4 border-accent bg-white px-6 py-8">
        <p className="font-heading text-xl text-primary">No orders yet.</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse open harvests and place your first pre-order.
        </p>
      </div>
    </div>
  );
}
