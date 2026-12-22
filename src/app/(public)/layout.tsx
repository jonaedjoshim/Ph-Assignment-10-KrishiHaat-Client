import { Suspense } from "react";

import { Footer } from "@/components/site/footer";
import { Navbar } from "@/components/site/navbar";
import { PageTransition } from "@/components/site/page-transition";

function NavbarFallback() {
  return <div className="h-16 border-b border-border bg-background" aria-hidden="true" />;
}

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <div className="flex-1">
        <PageTransition>{children}</PageTransition>
      </div>
      <Footer />
    </div>
  );
}
