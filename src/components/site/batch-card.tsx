import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export type BatchCardData = {
  _id: string;
  title?: string;
  cropName?: string;
  category?: string;
  cropId: { _id: string; name: string; nameBn?: string; image?: string } | string;
  district: string;
  pricePerKg: number;
  availableKg: number;
  totalKg: number;
  minOrderKg?: number;
  deliveryCharge?: number;
  harvestDate: string;
  image?: string;
  farmName?: string;
  operatorName?: string;
};

const fallbackImage =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=70";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

export function BatchCard({ batch }: { batch: BatchCardData }) {
  const crop = typeof batch.cropId === "string" ? null : batch.cropId;
  const image = (batch.image || crop?.image || fallbackImage).replace(
    /w=1200/g,
    "w=700",
  );
  const cropName = crop?.name ?? batch.cropName ?? "Harvest";
  const soldOut = batch.availableKg <= 0;

  return (
    <article className="flex h-full flex-col border border-border bg-white">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={`${cropName} batch from ${batch.district}`}
          loading="lazy"
          className="h-48 w-full object-cover"
        />
        {soldOut ? (
          <span className="absolute top-3 left-3 bg-primary px-2 py-1 text-xs font-semibold tracking-wide text-white uppercase">
            Sold Out
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-label font-semibold tracking-label text-primary uppercase">
          {cropName} · {batch.district}
        </p>
        <h3 className="mt-2 font-heading text-xl leading-snug font-semibold text-primary">
          {batch.title ?? `${cropName} harvest`}
        </h3>

        <dl className="mt-4 space-y-1 text-sm text-muted-foreground">
          <div className="flex justify-between gap-3">
            <dt>Harvest</dt>
            <dd className="font-medium text-foreground">{formatDate(batch.harvestDate)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Available</dt>
            <dd className="font-medium text-foreground">
              {batch.availableKg} / {batch.totalKg} kg
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>Farm</dt>
            <dd className="truncate font-medium text-foreground">
              {batch.farmName ?? batch.operatorName ?? "Verified farmer group"}
            </dd>
          </div>
        </dl>

        <div className="mt-auto pt-5">
          <div className="flex items-end justify-between border-t border-border pt-4">
            <p className="font-heading text-2xl leading-none text-primary">
              ৳{batch.pricePerKg}
              <span className="ml-1 text-xs font-normal tracking-wide text-muted-foreground uppercase">
                / kg
              </span>
            </p>
            {batch.minOrderKg ? (
              <p className="text-xs text-muted-foreground">Min {batch.minOrderKg} kg</p>
            ) : null}
          </div>
          {soldOut ? (
            <Button disabled variant="outline" size="sm" className="mt-4 w-full rounded-sm">
              Sold Out
            </Button>
          ) : (
            <Button asChild variant="outline" size="sm" className="mt-4 w-full rounded-sm hover:bg-sage">
              <Link href={`/batches/${batch._id}`}>
                View Details
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
