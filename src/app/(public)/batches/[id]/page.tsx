import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getServerSession } from "@/lib/session";

import { PreorderForm } from "@/components/site/preorder-form";

import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const batch = await getBatch(id).catch(() => null);
  if (!batch) {
    return { title: "Harvest Batch" };
  }
  const cropLabel = batch.cropName ?? batch.title ?? "Harvest";
  return {
    title: `${batch.title ?? cropLabel} · ${batch.district}`,
    description:
      batch.description ??
      `Pre-order ${cropLabel} from ${batch.farmName ?? batch.operatorName ?? "a verified farmer group"} in ${batch.district} — ৳${batch.pricePerKg}/kg, harvest ${batch.harvestDate.slice(0, 10)}.`,
    openGraph: {
      title: `${batch.title ?? cropLabel} — ${batch.district}`,
      description: batch.description ?? `Pre-order from verified farmer groups on KrishiHaat.`,
      images: batch.image ? [{ url: batch.image }] : undefined,
    },
  };
}

type CropRef = {
  _id: string;
  name: string;
  nameBn?: string;
  image?: string;
};

type BatchItem = {
  _id: string;
  code: string;
  title?: string;
  cropName?: string;
  category?: string;
  farmName?: string;
  minOrderKg?: number;
  deliveryCharge?: number;
  cropId: CropRef | string;
  district: string;
  location?: string;
  pricePerKg: number;
  availableKg: number;
  totalKg: number;
  harvestDate: string;
  image?: string;
  description?: string;
  operatorName?: string;
  status: string;
};

type BatchResponse = {
  success: boolean;
  data: BatchItem;
};

const fallbackImage =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=85";

async function getBatch(id: string): Promise<BatchItem | null> {
  const base = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://krishihaat.onrender.com";
  const response = await fetch(`${base}/api/batches/${id}`, {
    cache: "no-store",
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Batch unavailable");

  const data = (await response.json()) as BatchResponse;
  return data.data;
}

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));

function DetailFallback() {
  return (
    <main className="mx-auto max-w-350 animate-pulse px-6 py-16 lg:px-12" aria-hidden="true">
      <div className="h-4 w-24 bg-muted" />
      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <div className="h-96 bg-muted lg:col-span-7 sm:h-130" />
        <div className="space-y-5 lg:col-span-5">
          <div className="h-3 w-32 bg-muted" />
          <div className="h-12 w-2/3 bg-muted" />
          <div className="h-4 w-full bg-muted" />
          <div className="h-4 w-4/5 bg-muted" />
        </div>
      </div>
    </main>
  );
}

async function BatchDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getServerSession();
  let batch: BatchItem | null;

  try {
    batch = await getBatch(id);
  } catch {
    return (
      <main className="mx-auto max-w-350 px-6 py-16 lg:px-12">
        <Link
          href="/batches"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to harvests
        </Link>
        <div className="mt-10 border-l-4 border-destructive bg-white px-6 py-8">
          <p className="font-heading text-2xl text-primary">
            This harvest could not be loaded.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            The server may be unavailable. Please try again.
          </p>
        </div>
      </main>
    );
  }

  if (!batch) notFound();

  const crop = typeof batch.cropId === "string" ? null : batch.cropId;
  const image = batch.image || crop?.image || fallbackImage;
  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);

  return (
    <main className="mx-auto max-w-350 px-6 py-14 lg:px-12 lg:py-20">
      <Link
        href="/batches"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to harvests
      </Link>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7">
          <div
            className="h-96 w-full bg-sage bg-cover bg-center sm:h-130"
            style={{ backgroundImage: `url('${image}')` }}
            role="img"
            aria-label={`${crop?.name ?? "Harvest"} from ${batch.district}`}
          />
          <p className="mt-4 text-xs tracking-meta text-muted-foreground uppercase">
            {batch.code} · {batch.operatorName ?? "Verified farmer group"}
          </p>
        </div>

        <div className="lg:col-span-5 lg:pt-4">
          <p className="text-label font-semibold tracking-label text-primary uppercase">
            {batch.cropName ?? crop?.name ?? "Harvest"}
            {batch.category ? ` · ${batch.category}` : ""} · {batch.district}
          </p>
          <h1 className="mt-5 font-heading text-4xl leading-section tracking-heading sm:text-5xl">
            {batch.title ?? crop?.nameBn ?? crop?.name ?? "Open harvest"}
          </h1>
          <p className="mt-6 text-base leading-8 text-muted-foreground">
            {batch.description ??
              `A fresh batch from ${batch.district}, offered directly by the grower before picking.`}
          </p>

          <div className="mt-10 border-t border-border pt-8">
            <div className="flex flex-wrap items-end gap-10">
              <div className="border-l-4 border-accent pl-5">
                <p className="font-heading text-4xl leading-none text-primary">
                  ৳{batch.pricePerKg}
                </p>
                <p className="mt-2 text-xs tracking-meta text-muted-foreground uppercase">
                  per kg
                </p>
              </div>
              <div>
                <p className="font-heading text-2xl leading-none text-primary">
                  {batch.availableKg} kg
                </p>
                <p className="mt-2 text-xs tracking-meta text-muted-foreground uppercase">
                  available now
                </p>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex items-center justify-between text-xs tracking-meta text-muted-foreground uppercase">
                <span>{soldKg} kg reserved</span>
                <span>{batch.availableKg}/{batch.totalKg} kg left</span>
              </div>
              <div className="mt-2 h-2 w-full bg-sage">
                <div
                  className="h-2 bg-accent"
                  style={{
                    width: `${batch.totalKg > 0 ? Math.round((batch.availableKg / batch.totalKg) * 100) : 0}%`,
                  }}
                />
              </div>
              {batch.availableKg <= 0 ? (
                <p className="mt-2 text-xs font-semibold tracking-meta text-destructive uppercase">Sold out</p>
              ) : null}
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-border pt-8 text-sm">
              <div>
                <dt className="text-xs tracking-meta text-muted-foreground uppercase">
                  Harvest date
                </dt>
                <dd className="mt-2 font-medium text-primary">
                  {formatDate(batch.harvestDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs tracking-meta text-muted-foreground uppercase">
                  Location
                </dt>
                <dd className="mt-2 font-medium text-primary">
                  {batch.location ?? batch.district}
                </dd>
              </div>
              <div>
                <dt className="text-xs tracking-meta text-muted-foreground uppercase">
                  Total batch
                </dt>
                <dd className="mt-2 font-medium text-primary">{batch.totalKg} kg</dd>
              </div>
              <div>
                <dt className="text-xs tracking-meta text-muted-foreground uppercase">
                  Reserved
                </dt>
                <dd className="mt-2 font-medium text-primary">{soldKg} kg</dd>
              </div>
              <div>
                <dt className="text-xs tracking-meta text-muted-foreground uppercase">
                  Minimum order
                </dt>
                <dd className="mt-2 font-medium text-primary">{batch.minOrderKg ?? 1} kg</dd>
              </div>
              <div>
                <dt className="text-xs tracking-meta text-muted-foreground uppercase">
                  Delivery charge
                </dt>
                <dd className="mt-2 font-medium text-primary">৳{batch.deliveryCharge ?? 0}</dd>
              </div>
            </dl>

            <div className="mt-8 border-l-4 border-accent bg-white px-6 py-5">
              <p className="text-xs tracking-meta text-muted-foreground uppercase">From the farm</p>
              <p className="mt-2 font-heading text-xl text-primary">
                {batch.farmName ?? batch.operatorName ?? "Verified farmer group"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {batch.operatorName ? `${batch.operatorName} · ` : ""}
                {batch.district}
              </p>
            </div>
          </div>

          <PreorderForm
            batchId={batch._id}
            pricePerKg={batch.pricePerKg}
            availableKg={batch.availableKg}
            minOrderKg={batch.minOrderKg ?? 1}
            deliveryCharge={batch.deliveryCharge ?? 0}
            harvestDate={batch.harvestDate}
            isLoggedIn={!!session}
            role={session?.user.role ?? null}
            userName={session?.user.name}
            userEmail={session?.user.email}
          />
        </div>
      </div>
    </main>
  );
}

export default function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<DetailFallback />}>
      <BatchDetail params={params} />
    </Suspense>
  );
}
