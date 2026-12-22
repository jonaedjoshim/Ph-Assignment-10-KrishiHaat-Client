import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { BatchCard, type BatchCardData } from "@/components/site/batch-card";
import { MotionReveal } from "@/components/site/motion-reveal";
import { districts } from "@/lib/districts";
import { getServerSession, roleHome } from "@/lib/session";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: "KrishiHaat — Pre-order the Harvest from the Farm" },
  description:
    "Reserve mangoes, lychees, rice, honey and hilsha straight from verified Bangladeshi farmer groups before harvest. Fair price per kg, paid securely with SSLCommerz.",
};

const fieldImage =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=70";
const harvestImage =
  "https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=1000&q=85";
const marketImage =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=85";

async function getLatestBatches(): Promise<BatchCardData[]> {
  const base = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://krishihaat.onrender.com";
  // One retry: the free-tier API may be cold-starting on the first hit.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(
        `${base}/api/batches?limit=12&page=1&sort=harvestDate&order=asc`,
        { next: { revalidate: 60 } },
      );
      if (!response.ok) throw new Error("batches unavailable");
      const data = (await response.json()) as { items?: BatchCardData[] };
      return (data.items ?? []).filter((b) => b.availableKg > 0).slice(0, 6);
    } catch {
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 2500));
      }
    }
  }
  return [];
}

export default async function Home() {
  const [latestBatches, session] = await Promise.all([
    getLatestBatches(),
    getServerSession(),
  ]);
  const role = session?.user.role ?? "user";
  const sellHref = session
    ? role === "operator"
      ? "/dashboard/operator/add-batch"
      : roleHome(role)
    : "/register";
  const featuredBatch =
    latestBatches.find((batch) =>
      (batch.title ?? "").toLowerCase().includes("himsagar"),
    ) ?? latestBatches[0];
  const featuredHarvestDate = featuredBatch
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
      }).format(new Date(featuredBatch.harvestDate))
    : null;
  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Editorial hero: split, asymmetric, image overlapping a sage block */}
      <section className="mx-auto max-w-350 px-6 pt-14 pb-20 lg:px-12 lg:pt-20 lg:pb-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <MotionReveal className="flex h-full flex-col justify-center lg:col-span-7">
            <p className="text-label font-semibold tracking-label text-primary uppercase">
              Rajshahi · Himsagar · June
            </p>
            <h1 className="mt-6 max-w-4xl font-heading text-5xl leading-hero font-semibold tracking-display sm:text-6xl lg:text-7xl">
              The harvest,
              <br />
              before it is <span className="text-accent italic">picked.</span>
            </h1>
            <p className="mt-8 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
              Reserve mangoes, rice and honey straight from verified farmer
              groups. You pay now, they harvest with confidence, and the freshest
              produce reaches your door.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Button asChild size="lg" className="rounded-sm px-7">
                <Link href="/batches">
                  Browse harvests
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-sm border-foreground/25 bg-transparent px-7 hover:bg-sage hover:text-primary"
              >
                <Link href={sellHref}>Sell your harvest</Link>
              </Button>
            </div>

            <form
              action="/batches"
              method="GET"
              className="mt-8 flex max-w-xl items-stretch gap-2 border border-border bg-white p-2"
            >
              <label htmlFor="home-search" className="sr-only">
                Search harvests
              </label>
              <input
                id="home-search"
                name="search"
                placeholder="Search crop, district or farm…"
                className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
              />
              <label htmlFor="home-district" className="sr-only">
                District
              </label>
              <select
                id="home-district"
                name="district"
                defaultValue=""
                className="hidden border-l border-border bg-transparent px-3 text-sm sm:block"
              >
                <option value="">All districts</option>
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
              <Button type="submit" size="sm" className="shrink-0 rounded-sm">
                Search harvests
              </Button>
            </form>
          </MotionReveal>

          <MotionReveal className="flex h-full flex-col lg:col-span-5" delay={0.15}>
            <div
              className="h-95 w-full bg-sage bg-cover bg-center sm:h-130"
              style={{ backgroundImage: `url('${fieldImage}')` }}
              role="img"
              aria-label="Green harvest field in natural sunlight"
            />
            <div className="mt-6 border-l-4 border-accent bg-sage px-6 py-5 sm:px-8 sm:py-6">
              <p className="font-heading text-2xl leading-tight text-primary sm:text-3xl">
                2,000 kg reserved
                <br />
                before picking.
              </p>
              <p className="mt-2 text-xs tracking-meta text-primary/70 uppercase">
                Barind Mango Growers · Rajshahi
              </p>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* Trust strip — not cards */}
      <section className="border-y border-border bg-white">
        <div className="mx-auto grid max-w-350 gap-px px-6 sm:grid-cols-3 lg:px-12">
          {[
            ["01", "Direct from the grower"],
            ["02", "Verified farmer groups"],
            ["03", "Paid before harvest"],
          ].map(([number, label]) => (
            <div
              key={number}
              className="flex items-center gap-5 border-border px-2 py-6 sm:border-r sm:last:border-r-0 sm:px-6"
            >
              <span className="font-heading text-sm text-accent">{number}</span>
              <span className="text-sm font-medium tracking-tight">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Split story: small image left, large type right */}
      <section id="farmers" className="mx-auto max-w-350 px-6 py-24 lg:px-12 lg:py-32">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={harvestImage}
              alt="Farmer working in a field at harvest time"
              loading="lazy"
              className="h-80 w-17/20 object-cover sm:h-115"
            />
            <p className="mt-4 max-w-xs text-xs leading-5 tracking-wide text-muted-foreground uppercase">
              Photographed in the field · natural light, no studio
            </p>
          </div>

          <div className="lg:col-span-7 lg:pt-10">
            <p className="text-label font-semibold tracking-label text-primary uppercase">
              A shorter journey
            </p>
            <h2 className="mt-5 max-w-2xl font-heading text-4xl leading-section font-semibold tracking-heading sm:text-5xl">
              Three middlemen used to stand between this field and your kitchen.
            </h2>
            <p className="mt-7 max-w-xl text-base leading-8 text-muted-foreground">
              KrishiHaat removes the guesswork. The grower knows the demand
              before picking. You know the farm, the date and the price. Nobody
              hides behind a label.
            </p>

            <ol id="how-it-works" className="mt-12 space-y-7">
              {[
                ["Choose a Harvest", "Pick an open harvest batch from a crop you love."],
                ["Pre-order in kg", "Reserve the exact kilos you need — from the batch minimum upward."],
                ["Pay Securely", "Pay the full amount online with SSLCommerz; stock is reserved only after a validated payment."],
                ["Get It Delivered After Harvest", "The farmer harvests, dispatches and delivers — track every step in your orders."],
              ].map(([title, copy], index) => (
                <li key={title} className="grid grid-cols-step gap-6">
                  <span className="pt-1 font-heading text-sm text-accent">
                    0{index + 1}
                  </span>
                  <div className="border-b border-border pb-6">
                    <p className="font-heading text-xl font-semibold text-primary">
                      {title}
                    </p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">
                      {copy}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* In-season editorial spread — varied proportions, no card grid */}
      <section id="harvests" className="bg-primary text-white">
        <div className="mx-auto max-w-350 px-6 py-20 lg:px-12 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-label font-semibold tracking-label text-sage uppercase">
                In season now
              </p>
              <h2 className="mt-5 font-heading text-4xl leading-section tracking-heading sm:text-5xl">
                Mango, lychee, aromatic rice.
              </h2>
              <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">
                Each batch carries the farm name, the harvest date and the exact
                price per kilo. Nothing is hidden until it reaches your plate.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="flex flex-col gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={marketImage}
                  alt="Fresh produce at a market"
                  loading="lazy"
                  className="h-65 w-full object-cover sm:h-95"
                />
                <div className="bg-white p-6 text-primary sm:mb-0 sm:p-8">
                  <p className="font-heading text-3xl leading-none">
                    {featuredBatch ? featuredBatch.pricePerKg : "—"}
                  </p>
                  <p className="mt-2 text-xs tracking-meta uppercase">
                    BDT per kg · {featuredBatch?.cropName ?? "Season harvest"}
                  </p>
                  <div className="mt-7 h-px w-full bg-primary/20" />
                  <p className="mt-5 text-sm leading-6 text-primary/70">
                    {featuredHarvestDate
                      ? `Harvest opens ${featuredHarvestDate}. `
                      : "Harvest dates open across districts. "}
                    Minimum order {featuredBatch?.minOrderKg ?? 5} kg.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic: latest open harvest batches */}
      <section className="mx-auto max-w-350 px-6 py-20 lg:px-12 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-label font-semibold tracking-label text-primary uppercase">
              Open harvest batches
            </p>
            <h2 className="mt-4 max-w-2xl font-heading text-4xl leading-section font-semibold tracking-heading text-primary sm:text-5xl">
              Fresh from the field, still growing.
            </h2>
          </div>
          <Button asChild variant="outline" className="rounded-sm">
            <Link href="/batches">
              Browse all harvests
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>

        {latestBatches.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {latestBatches.map((batch, index) => (
              <MotionReveal key={batch._id} delay={index * 0.08} hover className="h-full">
                <BatchCard batch={batch} />
              </MotionReveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 border-l-4 border-accent bg-white px-6 py-8">
            <p className="font-heading text-xl text-primary">No open batches right now.</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              New harvests appear here as soon as farmer groups open them.
            </p>
          </div>
        )}
      </section>

      {/* Closing statement */}
      <section className="mx-auto max-w-350 px-6 py-24 lg:px-12 lg:py-32">
        <div className="flex flex-col gap-8 border-t border-border pt-10 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="max-w-3xl font-heading text-4xl leading-section tracking-heading sm:text-5xl">
            Know the farm.
            <br />
            <span className="text-accent italic">Trust the harvest.</span>
          </h2>
          <Button asChild size="lg" className="w-fit rounded-sm px-7" variant="outline">
            <Link href="/batches">
              Explore open batches
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
