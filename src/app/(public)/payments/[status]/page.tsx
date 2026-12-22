import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { PaymentOrderSummary } from "@/components/site/payment-order-summary";

const copy = {
  success: {
    label: "Payment confirmed",
    title: "Your harvest is reserved.",
    body: "The payment was validated and your order is confirmed. You can track it from your orders.",
    accent: "border-accent",
  },
  fail: {
    label: "Payment failed",
    title: "The payment did not go through.",
    body: "No stock was reserved. You can go back to the harvest and try again.",
    accent: "border-destructive",
  },
  cancel: {
    label: "Payment cancelled",
    title: "You cancelled the payment.",
    body: "No stock was reserved. The harvest is still available if you want to try again.",
    accent: "border-border",
  },
} as const;

type Status = keyof typeof copy;

function ResultFallback() {
  return (
    <main className="mx-auto max-w-350 animate-pulse px-6 py-16 lg:px-12" aria-hidden="true">
      <div className="h-96 max-w-2xl bg-muted" />
    </main>
  );
}

async function PaymentResult({
  params,
  searchParams,
}: {
  params: Promise<{ status: string }>;
  searchParams: Promise<{ orderId?: string; tranId?: string; status?: string }>;
}) {
  const { status } = await params;
  if (!(status in copy)) notFound();
  const current = copy[status as Status];
  const query = await searchParams;

  return (
    <main className="mx-auto max-w-350 px-6 py-16 lg:px-12 lg:py-24">
      <div className={`max-w-2xl border-l-4 ${current.accent} bg-white px-8 py-10 sm:px-10`}>
        <p className="text-label font-semibold tracking-label text-primary uppercase">
          {current.label}
        </p>
        <h1 className="mt-5 font-heading text-4xl leading-section tracking-heading text-primary sm:text-5xl">
          {current.title}
        </h1>
        <p className="mt-5 max-w-lg text-sm leading-7 text-muted-foreground">
          {current.body}
        </p>

        {status === "success" ? (
          <PaymentOrderSummary orderId={query.orderId} tranId={query.tranId} />
        ) : null}

        {query.orderId || query.tranId || query.status ? (
          <dl className="mt-8 space-y-2 border-t border-border pt-6 text-sm">
            {query.orderId ? (
              <div className="flex gap-3">
                <dt className="w-24 text-muted-foreground">Order</dt>
                <dd className="font-medium break-all text-primary">{query.orderId}</dd>
              </div>
            ) : null}
            {query.tranId ? (
              <div className="flex gap-3">
                <dt className="w-24 text-muted-foreground">Transaction</dt>
                <dd className="font-medium break-all text-primary">{query.tranId}</dd>
              </div>
            ) : null}
            {query.status ? (
              <div className="flex gap-3">
                <dt className="w-24 text-muted-foreground">Status</dt>
                <dd className="font-medium text-primary">{query.status}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {status === "success" ? (
            <>
              <Button asChild className="rounded-sm px-6">
                <Link href="/dashboard/user/orders">View my orders</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-sm px-6">
                <Link href="/batches">Browse harvests</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild className="rounded-sm px-6">
                <Link href="/batches">Browse harvests</Link>
              </Button>
              <Button asChild variant="outline" className="rounded-sm px-6">
                <Link href="/dashboard/user/orders">View my orders</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function PaymentResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ status: string }>;
  searchParams: Promise<{ orderId?: string; tranId?: string; status?: string }>;
}) {
  return (
    <Suspense fallback={<ResultFallback />}>
      <PaymentResult params={params} searchParams={searchParams} />
    </Suspense>
  );
}
