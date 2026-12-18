import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";

const fieldImage =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=85";
const harvestImage =
  "https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=1000&q=85";
const marketImage =
  "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=85";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Masthead */}
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-5 lg:px-12">
          <p className="font-heading text-xl font-semibold tracking-[-0.02em] text-primary">
            KrishiHaat
          </p>
          <nav className="hidden gap-8 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase md:flex">
            <span>Harvests</span>
            <span>Farmers</span>
            <span>How it works</span>
          </nav>
          <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
            BD · 2026
          </p>
        </div>
      </header>

      {/* Editorial hero: split, asymmetric, image overlapping a sage block */}
      <section className="mx-auto max-w-[1400px] px-6 pt-14 pb-20 lg:px-12 lg:pt-20 lg:pb-28">
        <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7 lg:pb-8">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-primary uppercase">
              Rajshahi · Himsagar · June
            </p>
            <h1 className="mt-6 max-w-4xl font-heading text-5xl leading-[0.98] font-semibold tracking-[-0.035em] sm:text-6xl lg:text-7xl">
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
              <Button size="lg" className="rounded-sm px-7">
                Browse harvests
                <ArrowUpRight className="size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-sm border-foreground/25 bg-transparent px-7 hover:bg-sage hover:text-primary"
              >
                Sell your harvest
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div
              className="h-[380px] w-full bg-sage bg-cover bg-center sm:h-[520px]"
              style={{ backgroundImage: `url('${fieldImage}')` }}
              role="img"
              aria-label="Green harvest field in natural sunlight"
            />
            <div className="-mt-10 ml-6 border-l-4 border-accent bg-sage px-6 py-5 sm:-mt-14 sm:ml-10 sm:px-8 sm:py-6">
              <p className="font-heading text-2xl leading-tight text-primary sm:text-3xl">
                2,000 kg reserved
                <br />
                before picking.
              </p>
              <p className="mt-2 text-xs tracking-[0.12em] text-primary/70 uppercase">
                Barind Mango Growers · Rajshahi
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip — not cards */}
      <section className="border-y border-border bg-white">
        <div className="mx-auto grid max-w-[1400px] gap-px px-6 sm:grid-cols-3 lg:px-12">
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
      <section className="mx-auto max-w-[1400px] px-6 py-24 lg:px-12 lg:py-32">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div
              className="h-[320px] w-[85%] bg-cover bg-center sm:h-[460px]"
              style={{ backgroundImage: `url('${harvestImage}')` }}
              role="img"
              aria-label="Farmer working in a field at harvest time"
            />
            <p className="mt-4 max-w-xs text-xs leading-5 tracking-wide text-muted-foreground uppercase">
              Photographed in the field · natural light, no studio
            </p>
          </div>

          <div className="lg:col-span-7 lg:pt-10">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-primary uppercase">
              A shorter journey
            </p>
            <h2 className="mt-5 max-w-2xl font-heading text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">
              Three middlemen used to stand between this field and your kitchen.
            </h2>
            <p className="mt-7 max-w-xl text-base leading-8 text-muted-foreground">
              KrishiHaat removes the guesswork. The grower knows the demand
              before picking. You know the farm, the date and the price. Nobody
              hides behind a label.
            </p>

            <ol className="mt-12 space-y-7">
              {[
                ["Choose", "Pick an open harvest batch from a crop you love."],
                ["Reserve", "Pre-order the kilos you need at a fair, clear price."],
                ["Receive", "Get it delivered fresh, just after the harvest."],
              ].map(([title, copy], index) => (
                <li key={title} className="grid grid-cols-[auto_1fr] gap-6">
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
      <section className="bg-primary text-white">
        <div className="mx-auto max-w-[1400px] px-6 py-20 lg:px-12 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold tracking-[0.22em] text-sage uppercase">
                In season now
              </p>
              <h2 className="mt-5 font-heading text-4xl leading-[1.05] tracking-[-0.03em] sm:text-5xl">
                Mango, lychee, aromatic rice.
              </h2>
              <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">
                Each batch carries the farm name, the harvest date and the exact
                price per kilo. Nothing is hidden until it reaches your plate.
              </p>
            </div>

            <div className="lg:col-span-7">
              <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr] sm:items-end">
                <div
                  className="h-[260px] bg-cover bg-center sm:h-[380px]"
                  style={{ backgroundImage: `url('${marketImage}')` }}
                  role="img"
                  aria-label="Fresh produce at a market"
                />
                <div className="bg-white p-6 text-primary sm:mb-0 sm:p-8">
                  <p className="font-heading text-3xl leading-none">120</p>
                  <p className="mt-2 text-xs tracking-[0.12em] uppercase">
                    BDT per kg · Himsagar
                  </p>
                  <div className="mt-7 h-px w-full bg-primary/20" />
                  <p className="mt-5 text-sm leading-6 text-primary/70">
                    Harvest opens 10 June. Minimum order 5 kg.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Closing statement */}
      <section className="mx-auto max-w-[1400px] px-6 py-24 lg:px-12 lg:py-32">
        <div className="flex flex-col gap-8 border-t border-border pt-10 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="max-w-3xl font-heading text-4xl leading-[1.05] tracking-[-0.03em] sm:text-5xl">
            Know the farm.
            <br />
            <span className="text-accent italic">Trust the harvest.</span>
          </h2>
          <Button size="lg" className="w-fit rounded-sm px-7" variant="outline">
            Explore open batches
            <ArrowUpRight className="size-4" />
          </Button>
        </div>
      </section>
    </main>
  );
}
