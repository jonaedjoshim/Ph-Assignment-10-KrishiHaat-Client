"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";
import { LanguageToggle } from "@/components/site/language-toggle";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { useLanguage } from "@/lib/i18n";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";

export function Navbar() {
  const { copy: t } = useLanguage();
  const navItems = [
    { label: t.navHarvests, href: "/batches", match: "/batches" },
    { label: t.navAssistant, href: "/dashboard/assistant", match: "/dashboard/assistant" },
    { label: t.navAbout, href: "/about", match: "/about" },
  ];
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Wake the free-tier API early so the first data request is not a cold start.
  useEffect(() => {
    const serverUrl =
      process.env.NEXT_PUBLIC_SERVER_URL ?? "https://krishihaat.onrender.com";
    fetch(`${serverUrl}/api/crops?limit=1`).catch(() => {});
  }, []);
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user;
  const role = (user as { role?: string } | undefined)?.role;
  const dashboardHref =
    role === "admin"
      ? "/dashboard/admin"
      : role === "operator"
        ? "/dashboard/operator"
        : "/dashboard/user";

  const handleSignOut = async () => {
    await authClient.signOut();
    toast.success("You have been signed out.");
    setMobileOpen(false);
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-350 items-center justify-between px-6 lg:px-12">
        <Link
          href="/"
          className="flex items-center gap-2"
          onClick={() => setMobileOpen(false)}
        >
          <Logo />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => {
            const active = pathname === item.match || pathname.startsWith(`${item.match}/`);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`border-b-2 py-1 text-xs font-medium tracking-nav uppercase transition-colors ${
                  active
                    ? "border-accent text-primary"
                    : "border-transparent text-muted-foreground hover:text-primary"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageToggle />
          <ThemeToggle />
          {isPending ? (
            <span className="text-xs tracking-nav text-muted-foreground uppercase">
              {t.loading}
            </span>
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 rounded-sm">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt=""
                      className="size-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-semibold text-white ring-2 ring-sage">
                      {(user.name ?? "K").charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-44 truncate">{user.name ?? "Account"}</span>
                  <ChevronDown className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-sm">
                <DropdownMenuLabel>
                  <span className="block truncate">{user.name ?? "Account"}</span>
                  <span className="mt-1 inline-block bg-sage px-2 py-0.5 text-xs font-semibold text-primary capitalize">
                    {role === "admin"
                      ? t.roleAdmin
                      : role === "operator"
                        ? t.roleOperator
                        : t.roleUser}
                  </span>
                  <span className="mt-1 block truncate text-xs font-normal text-muted-foreground">
                    {user.email}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => router.push(dashboardHref)}>
                  <LayoutDashboard className="size-4" />
                  {t.dashboard}
                </DropdownMenuItem>
                {role === "user" ? (
                  <DropdownMenuItem onSelect={() => router.push("/dashboard/user/orders")}>
                    <Package className="size-4" />
                    {t.myOrders}
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={handleSignOut}>
                  <LogOut className="size-4" />
                  {t.signOut}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="rounded-sm">
                <Link href="/login">{t.login}</Link>
              </Button>
              <Button asChild size="sm" className="rounded-sm px-4">
                <Link href="/register">{t.getStarted}</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <LanguageToggle />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="rounded-sm"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background md:hidden">
          <nav className="mx-auto flex max-w-350 flex-col px-6 py-4">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-border py-3 text-sm font-medium tracking-nav text-foreground uppercase"
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-4 flex flex-col gap-2">
              {user ? (
                <>
                  <Button
                    variant="outline"
                    className="rounded-sm"
                    onClick={() => {
                      setMobileOpen(false);
                      router.push(dashboardHref);
                    }}
                  >
                    {t.dashboard}
                  </Button>
                  <Button
                    variant="ghost"
                    className="rounded-sm"
                    onClick={handleSignOut}
                  >
                    <LogOut className="size-4" />
                    {t.signOut}
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="outline" className="rounded-sm">
                    <Link href="/login" onClick={() => setMobileOpen(false)}>
                      {t.login}
                    </Link>
                  </Button>
                  <Button asChild className="rounded-sm">
                    <Link href="/register" onClick={() => setMobileOpen(false)}>
                      {t.getStarted}
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
