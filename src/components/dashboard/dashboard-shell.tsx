"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  LayoutDashboard,
  MessageCircleQuestion,
  Leaf,
  LogOut,
  Menu,
  Package,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";
import { LanguageToggle } from "@/components/site/language-toggle";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { authClient } from "@/lib/auth-client";
import type { AppRole } from "@/lib/session";

type NavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  roles: AppRole[];
};

const navItems: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard, roles: ["user", "operator", "admin"] },
  { label: "My orders", href: "/dashboard/user/orders", icon: ShoppingBag, roles: ["user"] },
  { label: "Payment history", href: "/dashboard/user/payments", icon: BarChart3, roles: ["user"] },
  { label: "My batches", href: "/dashboard/operator/my-batches", icon: Package, roles: ["operator"] },
  { label: "Add a batch", href: "/dashboard/operator/add-batch", icon: Leaf, roles: ["operator"] },
  { label: "Crops", href: "/dashboard/admin/crops", icon: Leaf, roles: ["admin"] },
  { label: "Users", href: "/dashboard/admin/users", icon: Users, roles: ["admin"] },
  { label: "All batches", href: "/dashboard/admin/batches", icon: Package, roles: ["admin"] },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: BarChart3, roles: ["admin"] },
  { label: "Assistant", href: "/dashboard/assistant", icon: MessageCircleQuestion, roles: ["user", "operator", "admin"] },
];

export function DashboardShell({
  role,
  userName,
  userImage,
  children,
}: {
  role: AppRole;
  userName: string;
  userImage?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // Wake the free-tier API as soon as any dashboard page opens so later
  // in-dashboard navigation does not sit on a cold start.
  useEffect(() => {
    const serverUrl =
      process.env.NEXT_PUBLIC_SERVER_URL ?? "https://krishihaat.onrender.com";
    fetch(`${serverUrl}/api/crops?limit=1`).catch(() => {});
  }, []);
  const items = navItems.filter((item) => item.roles.includes(role));

  const handleSignOut = async () => {
    await authClient.signOut();
    toast.success("You have been signed out.");
    router.push("/");
    router.refresh();
  };

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 p-4">
      <p className="px-3 pb-3 text-label font-semibold tracking-label text-white/60 uppercase">
        {role === "admin" ? "Admin" : role === "operator" ? "Farmer group" : "Buyer"}
      </p>
      {items.map((item) => {
        const active =
          item.href === "/dashboard"
            ? pathname === "/dashboard"
            : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href + item.label}
            href={item.href}
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 px-3 py-3 text-sm transition-colors ${
              active
                ? "bg-card/12 text-white"
                : "text-white/70 hover:bg-muted/8 hover:text-white"
            }`}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
      <div className="mt-auto border-t border-white/15 pt-4">
        <button
          type="button"
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 px-3 py-3 text-sm text-white/70 transition-colors hover:bg-muted/8 hover:text-white"
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-5">
      <aside className="hidden bg-forest text-white lg:flex lg:flex-col">
        <div className="border-b border-white/15 px-7 py-6">
          <Link href="/">
            <Logo
              textClassName="text-2xl text-white"
              markClassName="size-10 ring-1 ring-sage/50"
            />
          </Link>
          <div className="mt-4 flex items-center gap-3">
            {userImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={userImage} alt="" className="size-9 rounded-full object-cover ring-2 ring-sage" />
            ) : (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card/15 text-sm font-semibold text-white ring-2 ring-sage">
                {userName.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-medium text-white">{userName}</p>
              <p className="text-xs text-white/60 capitalize">
                {role === "admin" ? "Admin" : role === "operator" ? "Farmer group" : "Buyer"}
              </p>
            </div>
          </div>
        </div>
        {nav}
      </aside>

      <div className="lg:col-span-4">
        <header className="flex items-center justify-between border-b border-border bg-background px-6 py-4 lg:px-10">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="rounded-sm lg:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
            <p className="text-xs font-medium tracking-nav text-muted-foreground uppercase">
              Dashboard
            </p>
          </div>
          <div className="flex items-center gap-4">
            <LanguageToggle />
            <ThemeToggle />
            <div className="hidden items-center gap-2 sm:flex">
              {userImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={userImage} alt="" className="size-9 rounded-full object-cover ring-2 ring-sage" />
              ) : (
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-forest text-sm font-semibold text-white ring-2 ring-sage">
                  {userName.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="leading-tight">
                <p className="max-w-36 truncate text-sm font-medium text-primary">{userName}</p>
                <p className="text-xs text-muted-foreground capitalize">
                  {role === "admin" ? "Admin" : role === "operator" ? "Farmer group" : "Buyer"}
                </p>
              </div>
            </div>
            <Link href="/" className="text-xs font-medium tracking-nav text-primary uppercase hover:text-accent">
              View site
            </Link>
          </div>
        </header>

        {open ? (
          <div className="border-b border-border bg-forest text-white lg:hidden">{nav}</div>
        ) : null}

        <main className="px-6 py-10 lg:px-10 lg:py-12">{children}</main>
      </div>
    </div>
  );
}
