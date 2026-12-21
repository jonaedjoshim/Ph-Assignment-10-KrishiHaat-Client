import { Skeleton } from "@/components/ui/skeleton";

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-350 px-6 pt-14 pb-24 lg:px-12 lg:pt-20" aria-hidden="true">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-5 h-14 w-96 max-w-full" />
      <Skeleton className="mt-6 h-4 w-96 max-w-full" />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="border border-border bg-white">
            <Skeleton className="h-48 w-full rounded-none" />
            <div className="space-y-3 p-5">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
