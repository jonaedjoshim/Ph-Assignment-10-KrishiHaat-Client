import type { ReactNode } from "react";

import { DemoAccounts } from "@/components/site/demo-accounts";
import { PageTransition } from "@/components/site/page-transition";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-primary px-12 py-16 text-white lg:flex">
        <div>
          <p className="text-label font-semibold tracking-label text-sage uppercase">
            KrishiHaat · Bangladesh
          </p>
          <h2 className="mt-8 max-w-lg font-heading text-5xl leading-section tracking-heading">
            Straight from the field to your table.
          </h2>
          <p className="mt-6 max-w-md text-sm leading-7 text-white/70">
            Pre-order before the harvest, know the grower by name, and pay a
            fair price directly to the people who raised the crop.
          </p>
          <div className="mt-10 max-w-md">
            <DemoAccounts variant="dark" />
          </div>
        </div>

        <div className="border-t border-white/15 pt-6 text-xs tracking-meta text-white/60">
          <p>2,000 kg reserved before picking.</p>
          <p className="mt-1">Barind Mango Growers · Rajshahi</p>
        </div>
      </section>

      <section className="flex items-center justify-center bg-background px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <PageTransition>{children}</PageTransition>
          <div className="mt-10 lg:hidden">
            <DemoAccounts />
          </div>
        </div>
      </section>
    </main>
  );
}
