import { requireSession } from "@/lib/session";

import { AssistantChat } from "./assistant-chat";

export default async function AssistantPage() {
  await requireSession("/dashboard/assistant");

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
        <AssistantChat />
      </div>
    </div>
  );
}
