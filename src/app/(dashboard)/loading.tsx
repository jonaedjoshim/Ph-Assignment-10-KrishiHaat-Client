import { Skeleton } from "@/components/ui/skeleton";

// Wraps every dashboard segment's children in a Suspense boundary, so
// per-request session/data reads in pages stream behind this fallback
// instead of blocking instant navigations (Next.js 16 Cache Components).
export default function DashboardLoading() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-4 h-10 w-64 max-w-full" />
      <Skeleton className="mt-4 h-4 w-96 max-w-full" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
      <Skeleton className="mt-6 h-64 w-full" />
    </div>
  );
}
