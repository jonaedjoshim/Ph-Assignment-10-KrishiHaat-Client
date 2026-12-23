import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";

import { COPY } from "@/lib/i18n-copy";

import { Button } from "@/components/ui/button";

import { BatchFilters } from "@/components/site/batch-filters";
import { BatchCard, type BatchCardData } from "@/components/site/batch-card";
import { MotionReveal } from "@/components/site/motion-reveal";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Harvest Batches",
  description:
    "Browse open harvest batches by crop, category and district. Search, filter, sort and pre-order kilograms directly from farmer groups.",
};

type BatchItem = BatchCardData & { code: string };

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
  category?: string | string[];
  sort?: string | string[];
  order?: string | string[];
  page?: string | string[];
};

const categories = ["Fruit", "Vegetable", "Rice & Grain", "Fish", "Honey & Dairy", "Spice"];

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
  const categoryValue = first(params.category) ?? "";
  const category = categories.includes(categoryValue) ? categoryValue : "";
  return { search, district, category, sort, order, page };
};

async function getBatches(query: ReturnType<typeof normalize>): Promise<BatchResponse> {
  const base = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://krishihaat.onrender.com";
  const params = new URLSearchParams();
  params.set("limit", "9");
  params.set("page", String(query.page));
  params.set("sort", query.sort);
  params.set("order", query.order);
  if (query.search) params.set("search", query.search);
  if (query.district) params.set("district", query.district);
  if (query.category) params.set("category", query.category);

  const doFetch = () =>
    fetch(`${base}/api/batches?${params.toString()}`, {
      cache: "no-store",
    });

  let response: Response;
  try {
    response = await doFetch();
  } catch {
    // Free-tier API may be cold-starting; retry once after a pause.
    await new Promise((resolve) => setTimeout(resolve, 2500));
    response = await doFetch();
  }
  if (!response.ok && [502, 503, 504].includes(response.status)) {
    await new Promise((resolve) => setTimeout(resolve, 2500));
    response = await doFetch();
  }
  if (!response.ok) throw new Error("Harvests are unavailable right now");

  return (await response.json()) as BatchResponse;
}

function ListFallback() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <div key={item} className="animate-pulse border border-border bg-card">
          <div className="h-48 bg-muted" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-28 bg-muted" />
            <div className="h-6 w-3/4 bg-muted" />
            <div className="h-4 w-full bg-muted" />
            <div className="h-9 w-full bg-muted" />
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
  if (query.category) params.set("category", query.category);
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
      <div className="border-l-4 border-destructive bg-card px-6 py-8">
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
  const filtered = Boolean(query.search || query.district || query.category);

  if (items.length === 0) {
    return (
      <div className="border-l-4 border-accent bg-card px-6 py-10">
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

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((batch, index) => (
          <MotionReveal key={batch._id} delay={(index % 3) * 0.08} hover className="h-full">
            <BatchCard batch={batch} />
          </MotionReveal>
        ))}
      </div>

      {data.totalPages > 1 ? (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
          {data.page > 1 ? (
            <Button asChild variant="outline" size="sm" className="rounded-sm">
              <Link href={pageHref(query, data.page - 1)}>Previous</Link>
            </Button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((page) => (
              <Button
                key={page}
                asChild
                variant={page === data.page ? "default" : "outline"}
                size="sm"
                className="rounded-sm"
              >
                <Link href={pageHref(query, page)} aria-current={page === data.page ? "page" : undefined}>
                  {page}
                </Link>
              </Button>
            ))}
          </div>
          {data.page < data.totalPages ? (
            <Button asChild variant="outline" size="sm" className="rounded-sm">
              <Link href={pageHref(query, data.page + 1)}>Next</Link>
            </Button>
          ) : (
            <span />
          )}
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
    ...(first(raw.category) ? { category: first(raw.category) } : {}),
    ...(first(raw.sort) ? { sort: first(raw.sort) } : {}),
    ...(first(raw.order) ? { order: first(raw.order) } : {}),
    ...(first(raw.page) ? { page: first(raw.page) } : {}),
  });

  return (
    <>
      <BatchFilters
        search={query.search}
        district={query.district}
        category={query.category}
        sort={query.sort}
        order={query.order}
      />
      <Suspense fallback={<ListFallback />}>
        <BatchList batches={getBatches(query)} query={query} />
      </Suspense>
    </>
  );
}

export default async function BatchesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const lang =
    (await cookies()).get("kh-lang")?.value === "bn" ? "bn" : "en";
  const s = COPY[lang];

  return (
    <main>
      <section className="mx-auto max-w-350 px-6 pt-14 pb-10 lg:px-12 lg:pt-20">
        <p className="text-label font-semibold tracking-label text-primary uppercase">
          {s.batchesEyebrow}
        </p>
        <h1 className="mt-5 max-w-4xl font-heading text-5xl leading-hero tracking-display sm:text-6xl">
          {s.batchesTitlePre}{" "}
          <span className="text-accent italic">{s.batchesTitleAccent}</span>
        </h1>
        <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground">
          {s.batchesSub}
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
