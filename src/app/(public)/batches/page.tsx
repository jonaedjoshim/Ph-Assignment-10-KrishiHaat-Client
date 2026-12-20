import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { Button } from "@/components/ui/button";

import { BatchFilters } from "./batch-filters";

type CropRef = {
  _id: string;
  name: string;
  nameBn?: string;
  image?: string;
};

type BatchItem = {
  _id: string;
  code: string;
  cropId: CropRef | string;
  district: string;
  pricePerKg: number;
  availableKg: number;
  totalKg: number;
  harvestDate: string;
  image?: string;
  description?: string;
  operatorName?: string;
};

type BatchResponse = {
  success: boolean;
  items: BatchItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

type SearchParams = {
  search?: string | string[];
  district?: string | string[];
  sort?: string | string[];
  order?: string | string[];
  page?: string | string[];
};

const fallbackImage =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=85";

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

const normalize = (params: SearchParams) => {
  const search = (first(params.search) ?? "").trim().slice(0, 80);
  const district = (first(params.district) ?? "").trim().slice(0, 60);
  const sortValue = first(params.sort);
  const sort = ["harvestDate", "pricePerKg", "createdAt"].includes(sortValue ?? "")
    ? (sortValue as string)
    : "harvestDate";
  const orderValue = first(params.order);
  const order: "asc" | "desc" = orderValue === "asc" || orderValue === "desc" ? orderValue : "desc";
  const page = Math.max(1, Number(first(params.page) ?? "1") || 1);
  return { search, district, sort, order, page };
};

async function getBatches(query: ReturnType<typeof normalize>): Promise<BatchResponse> {
  const base = process.env.NEXT_PUBLIC_SERVER_URL ?? "http://localhost:5000";
  const params = new URLSearchParams();
  params.set("limit", "12");
  params.set("page", String(query.page));
  params.set("sort", query.sort);
  params.set("order", query.order);
  if (query.search) params.set("search", query.search);
  if (query.district) params.set("district", query.district);

  const response = await fetch(`${base}/api/batches?${params.toString()}`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Harvests are unavailable right now");

  return (await response.json()) as BatchResponse;
}

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(value));

function ListFallback() {
  return (
    <div className="animate-pulse space-y-12" aria-hidden="true">
      {[0, 1, 2].map((item) => (
        <div key={item} className="grid gap-8 border-t border-border py-12 lg:grid-cols-12">
          <div className="h-80 bg-muted lg:col-span-5 sm:h-115" />
          <div className="space-y-5 lg:col-span-7">
            <div className="h-3 w-32 bg-muted" />
            <div className="h-10 w-2/3 bg-muted" />
            <div className="h-4 w-full bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

function pageHref(query: ReturnType<typeof normalize>, page: number) {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.district) params.set("district", query.district);
  if (query.sort !== "harvestDate") params.set("sort", query.sort);
  if (query.order !== "desc") params.set("order", query.order);
  if (page > 1) params.set("page", String(page));
  const value = params.toString();
  return value ? `/batches?${value}` : "/batches";
}

async function BatchList({
  batches,
  query,
}: {
  batches: Promise<BatchResponse>;
  query: ReturnType<typeof normalize>;
}) {
  let data: BatchResponse;

  try {
    data = await batches;
  } catch {
    return (
      <div className="border-l-4 border-destructive bg-white px-6 py-8">
        <p className="font-heading text-xl text-primary">
          Harvests could not be loaded.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          The server may still be waking up. Please refresh in a moment.
        </p>
      </div>
    );
  }

  const items = data.items;
  const filtered = Boolean(query.search || query.district);

  if (items.length === 0) {
    return (
      <div className="border-l-4 border-accent bg-white px-6 py-10">
        <p className="font-heading text-2xl text-primary">
          {filtered ? "No harvests match this search." : "No open batches yet."}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {filtered
            ? "Try a different crop name, district, or sort."
            : "New harvests appear here as farmer groups open them."}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-8">
        <p className="text-sm text-muted-foreground">
          {data.total} {data.total === 1 ? "open harvest" : "open harvests"}
          {filtered ? " matched" : ""}
        </p>
        <p className="text-xs tracking-meta text-muted-foreground uppercase">
          Page {data.page} of {data.totalPages}
        </p>
      </div>

      {items.map((batch, index) => {
        const crop = typeof batch.cropId === "string" ? null : batch.cropId;
        const image = batch.image || crop?.image || fallbackImage;
        const reversed = index % 2 === 1;

        return (
          <article
            key={batch._id}
            className="grid gap-8 border-t border-border py-12 lg:grid-cols-12 lg:gap-10 lg:py-16"
          >
            <div
              className={`h-80 w-full bg-cover bg-center sm:h-115 lg:col-span-5 ${
                reversed ? "lg:order-2" : ""
              }`}
              style={{ backgroundImage: `url('${image}')` }}
              role="img"
              aria-label={`${crop?.name ?? "Harvest"} batch from ${batch.district}`}
            />

            <div
              className={`lg:col-span-7 ${
                reversed ? "lg:order-1 lg:pt-8" : "lg:pt-6"
              }`}
            >
              <p className="text-label font-semibold tracking-label text-primary uppercase">
                {crop?.name ?? "Harvest"} · {batch.district}
              </p>
              <h2 className="mt-4 font-heading text-3xl leading-section tracking-heading sm:text-4xl">
                {crop?.nameBn ?? "Fresh harvest"}, picked for you.
              </h2>
              <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground">
                {batch.description ??
                  `${batch.operatorName ?? "A verified farmer group"} is offering this batch at a clear price per kilo.`}
              </p>

              <div className="mt-8 flex flex-wrap items-end gap-8">
                <div className="border-l-4 border-accent pl-5">
                  <p className="font-heading text-3xl leading-none text-primary">
                    ৳{batch.pricePerKg}
                  </p>
                  <p className="mt-2 text-xs tracking-meta text-muted-foreground uppercase">
                    per kg
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-primary">
                    {batch.availableKg} kg open
                  </p>
                  <p className="mt-1 text-xs tracking-meta text-muted-foreground uppercase">
                    Harvest {formatDate(batch.harvestDate)}
                  </p>
                </div>
              </div>

              <Button
                asChild
                variant="outline"
                size="sm"
                className="mt-8 w-fit rounded-sm"
              >
                <Link href={`/batches/${batch._id}`}>
                  View batch
                  <ArrowUpRight className="size-4" />
                </Link>
              </Button>
            </div>
          </article>
        );
      })}

      {data.totalPages > 1 ? (
        <div className="flex items-center justify-between gap-4 border-t border-border pt-8">
          {data.page > 1 ? (
            <Button asChild variant="outline" size="sm" className="rounded-sm">
              <Link href={pageHref(query, data.page - 1)}>Previous</Link>
            </Button>
          ) : (
            <span />
          )}
          {data.page < data.totalPages ? (
            <Button asChild variant="outline" size="sm" className="rounded-sm">
              <Link href={pageHref(query, data.page + 1)}>Next</Link>
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

async function BatchesContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const raw = await searchParams;
  const query = normalize({
    ...(first(raw.search) ? { search: first(raw.search) } : {}),
    ...(first(raw.district) ? { district: first(raw.district) } : {}),
    ...(first(raw.sort) ? { sort: first(raw.sort) } : {}),
    ...(first(raw.order) ? { order: first(raw.order) } : {}),
    ...(first(raw.page) ? { page: first(raw.page) } : {}),
  });

  return (
    <>
      <BatchFilters
        search={query.search}
        district={query.district}
        sort={query.sort}
        order={query.order}
      />
      <Suspense fallback={<ListFallback />}>
        <BatchList batches={getBatches(query)} query={query} />
      </Suspense>
    </>
  );
}

export default function BatchesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <main>
      <section className="mx-auto max-w-350 px-6 pt-14 pb-10 lg:px-12 lg:pt-20">
        <p className="text-label font-semibold tracking-label text-primary uppercase">
          Open harvests
        </p>
        <h1 className="mt-5 max-w-4xl font-heading text-5xl leading-hero tracking-display sm:text-6xl">
          This week&apos;s <span className="text-accent italic">fields.</span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground">
          Every batch names its grower, harvest date and price per kilo. Reserve
          before picking, then receive it fresh.
        </p>
      </section>

      <section className="mx-auto max-w-350 px-6 pb-24 lg:px-12 lg:pb-32">
        <Suspense fallback={<ListFallback />}>
          <BatchesContent searchParams={searchParams} />
        </Suspense>
      </section>
    </main>
  );
}
