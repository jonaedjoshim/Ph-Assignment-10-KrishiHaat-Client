import Link from "next/link";

import { Button } from "@/components/ui/button";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About KrishiHaat",
  description:
    "KrishiHaat connects verified Bangladeshi farmer groups with city buyers before picking — fair prices for farmers, traceable produce for homes.",
};

const fieldImage =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=70";
const marketImage =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=70";

export default function AboutPage() {
  return (
    <main>
      <section className="mx-auto max-w-350 px-6 pt-14 pb-16 lg:px-12 lg:pt-20 lg:pb-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-label font-semibold tracking-label text-primary uppercase">
              About KrishiHaat
            </p>
            <h1 className="mt-5 max-w-4xl font-heading text-5xl leading-hero tracking-display sm:text-6xl">
              A fair harvest,
              <br />
              <span className="text-accent italic">before it leaves the field.</span>
            </h1>
            <p className="mt-8 max-w-xl text-base leading-8 text-muted-foreground">
              KrishiHaat connects verified farmer groups with buyers before the
              picking starts. Buyers reserve the kilos they need, farmers know
              the demand, and the produce travels a shorter, more honest road.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div
              className="h-80 w-full bg-sage bg-cover bg-center sm:h-115"
              style={{ backgroundImage: `url('${fieldImage}')` }}
              role="img"
              aria-label="Green farmland in natural light"
            />
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-white">
        <div className="mx-auto grid max-w-350 gap-10 px-6 py-14 sm:grid-cols-3 lg:px-12">
          {[
            ["For farmers", "Open a batch, set a fair price, and harvest with confirmed demand."],
            ["For buyers", "See the farm, the date and the price — then reserve with confidence."],
            ["For trust", "Verified groups, clear status, and payment reserved only after validation."],
          ].map(([title, copy]) => (
            <div key={title} className="border-l border-border pl-5">
              <p className="font-heading text-xl text-primary">{title}</p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-350 px-6 py-20 lg:px-12 lg:py-28">
        <div className="grid items-end gap-12 lg:grid-cols-12">
        <div className="max-w-2xl lg:col-span-7">
          <p className="text-label font-semibold tracking-label text-primary uppercase">
            The promise
          </p>
          <h2 className="mt-5 font-heading text-4xl leading-section tracking-heading text-primary sm:text-5xl">
            Know the farm. Trust the harvest.
          </h2>
          <p className="mt-6 text-base leading-8 text-muted-foreground">
            No hidden middle steps. No mystery pricing. Just the grower, the
            batch, and a clear price per kilo.
          </p>
          <Button asChild size="lg" className="mt-8 rounded-sm px-7">
            <Link href="/batches">See open harvests</Link>
          </Button>
        </div>
        <div className="lg:col-span-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={marketImage}
            alt="Fresh produce at a market stall"
            loading="lazy"
            className="h-72 w-full object-cover sm:h-96"
          />
          <p className="mt-3 text-xs tracking-meta text-muted-foreground uppercase">
            From the market shelf back to the field
          </p>
        </div>
        </div>
      </section>
    </main>
  );
}
