import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center bg-background px-6 py-16">
      <div className="mx-auto w-full max-w-350 border-l-4 border-accent bg-white px-8 py-12 sm:px-12">
        <p className="text-label font-semibold tracking-label text-primary uppercase">
          404 · Not found
        </p>
        <h1 className="mt-5 max-w-2xl font-heading text-4xl leading-section tracking-heading text-primary sm:text-5xl">
          This field is not on the map.
        </h1>
        <p className="mt-5 max-w-lg text-sm leading-7 text-muted-foreground">
          The page you asked for is missing or has moved. The harvests are still
          here.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild className="rounded-sm px-6">
            <Link href="/">Go home</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-sm px-6">
            <Link href="/batches">Browse harvests</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
