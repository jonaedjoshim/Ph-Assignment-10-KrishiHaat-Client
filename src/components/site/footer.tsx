"use client";

import Link from "next/link";

import { Logo } from "@/components/site/logo";
import { useLanguage } from "@/lib/i18n";

const xIcon = (
  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const facebookIcon = (
  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const instagramIcon = (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
  </svg>
);

const youtubeIcon = (
  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
    <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
  </svg>
);

const socials = [
  { label: "KrishiHaat on X", href: "https://x.com/krishihaat", icon: xIcon },
  { label: "KrishiHaat on Facebook", href: "https://facebook.com/krishihaat", icon: facebookIcon },
  { label: "KrishiHaat on Instagram", href: "https://instagram.com/krishihaat", icon: instagramIcon },
  { label: "KrishiHaat on YouTube", href: "https://youtube.com/@krishihaat", icon: youtubeIcon },
];

export function Footer() {
  const { copy: t } = useLanguage();
  const explore = [
    { label: t.footerHarvests, href: "/batches" },
    { label: t.footerAbout, href: "/about" },
    { label: t.footerHowItWorks, href: "/#how-it-works" },
  ];
  const categories = [
    { label: t.footerFruit, href: "/batches?category=Fruit" },
    { label: t.footerRiceGrain, href: "/batches?category=Rice+%26+Grain" },
    { label: t.footerHoneyDairy, href: "/batches?category=Honey+%26+Dairy" },
    { label: t.footerFish, href: "/batches?category=Fish" },
  ];

  return (
    <footer className="border-t border-border bg-forest text-white">
      <div className="mx-auto max-w-350 px-6 py-16 lg:px-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Logo
              textClassName="text-3xl text-white"
              markClassName="size-11 ring-1 ring-sage/50"
            />
            <p className="mt-4 max-w-sm text-sm leading-7 text-white/70">
              {t.footerTagline}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {socials.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center border border-white/25 text-white/80 transition-colors hover:border-accent hover:text-accent"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-7 lg:grid-cols-3">
            <div>
              <p className="text-xs font-semibold tracking-label text-sage uppercase">
                {t.footerExplore}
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
                {t.footerCategories}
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
                {t.footerContact}
              </p>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-white/80">
                <li>hello@krishihaat.com</li>
                <li>+880 1700-000000</li>
                <li>Rajshahi, Bangladesh</li>
                <li>Sun – Fri · 9am – 6pm</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs tracking-meta text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footerRights}</p>
          <p>{t.footerGrownWith}</p>
        </div>
      </div>
    </footer>
  );
}
