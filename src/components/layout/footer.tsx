import Link from "next/link";

const explore = [
  { label: "Harvests", href: "/#harvests" },
  { label: "Farmers", href: "/#farmers" },
  { label: "How it works", href: "/#how-it-works" },
];

const categories = [
  { label: "Mango", href: "/#harvests" },
  { label: "Aromatic rice", href: "/#harvests" },
  { label: "Honey", href: "/#harvests" },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-primary text-white">
      <div className="mx-auto max-w-350 px-6 py-16 lg:px-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="font-heading text-3xl font-semibold tracking-logo">
              KrishiHaat
            </p>
            <p className="mt-4 max-w-sm text-sm leading-7 text-white/70">
              A harvest pre-order platform connecting Bangladeshi farmer groups
              with homes that want to know exactly where their food grew.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-7 lg:grid-cols-3">
            <div>
              <p className="text-xs font-semibold tracking-label text-sage uppercase">
                Explore
              </p>
              <ul className="mt-5 space-y-3">
                {explore.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-sm text-white/80 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold tracking-label text-sage uppercase">
                Categories
              </p>
              <ul className="mt-5 space-y-3">
                {categories.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="text-sm text-white/80 transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 lg:col-span-1">
              <p className="text-xs font-semibold tracking-label text-sage uppercase">
                Contact
              </p>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-white/80">
                <li>hello@krishihaat.example</li>
                <li>Rajshahi, Bangladesh</li>
                <li>Sun – Fri · 9am – 6pm</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs tracking-meta text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 KrishiHaat. All rights reserved.</p>
          <p>Grown with farmers, not for them.</p>
        </div>
      </div>
    </footer>
  );
}
