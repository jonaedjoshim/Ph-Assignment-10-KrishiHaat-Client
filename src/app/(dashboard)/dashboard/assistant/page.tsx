import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/session";

import { AssistantChat } from "@/components/dashboard/assistant-chat";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Assistant",
  description: "Ask the KrishiHaat assistant about harvests, batches, orders and payments.",
  robots: { index: false, follow: false },
};

// This page reads the session (DB-backed) from the verified request.
// Opt this segment out of instant-navigation validation (like the
// dashboard layout already does) and stream the gated chat behind a
// Suspense boundary inside the page itself.
export const instant = false;

async function AssistantSection() {
  await requireSession("/dashboard/assistant");
  return <AssistantChat />;
}

export default function AssistantPage() {
  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        KrishiHaat assistant
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Ask about harvests.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        Pre-orders, batches, operator verification and payments — ask in Bangla
        or English. For live prices and order status, check the batches and
        orders pages.
      </p>
      <div className="mt-10 max-w-2xl">
        <Suspense
          fallback={
            <div aria-hidden="true">
              <Skeleton className="h-40 w-full" />
              <Skeleton className="mt-4 h-12 w-full" />
            </div>
          }
        >
          <AssistantSection />
        </Suspense>
      </div>
    </div>
  );
}
