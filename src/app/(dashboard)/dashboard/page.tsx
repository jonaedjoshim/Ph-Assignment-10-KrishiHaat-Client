import Link from "next/link";

import { Button } from "@/components/ui/button";
import { requireSession, roleHome } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const session = await requireSession("/dashboard");
  const role = session.user.role ?? "user";

  if (role === "user") redirect(roleHome(role));

  return (
    <div>
      <p className="text-label font-semibold tracking-label text-primary uppercase">
        {role === "admin" ? "Admin overview" : "Operator overview"}
      </p>
      <h1 className="mt-4 font-heading text-4xl tracking-heading text-primary sm:text-5xl">
        Welcome, {session.user.name?.split(" ")[0] ?? "there"}.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
        {role === "admin"
          ? "Manage crops, users, batches and payments from here."
          : "Create harvest batches and track your orders from here."}
      </p>

      <div className="mt-10 grid gap-px border border-border bg-border sm:grid-cols-2">
        {role === "admin"
          ? [
              ["Crops", "Manage the crop catalog.", "/dashboard/crops"],
              ["Users", "Review and verify accounts.", "/dashboard/users"],
            ].map(([title, copy, href]) => (
              <div key={title} className="bg-white p-8">
                <p className="font-heading text-2xl text-primary">{title}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p>
                <Button asChild variant="outline" size="sm" className="mt-6 rounded-sm">
                  <Link href={href}>Open</Link>
                </Button>
              </div>
            ))
          : [
              ["My batches", "Create and manage harvest batches.", "/dashboard/batches"],
              ["Orders", "See pre-orders for your batches.", "/dashboard/orders"],
            ].map(([title, copy, href]) => (
              <div key={title} className="bg-white p-8">
                <p className="font-heading text-2xl text-primary">{title}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p>
                <Button asChild variant="outline" size="sm" className="mt-6 rounded-sm">
                  <Link href={href}>Open</Link>
                </Button>
              </div>
            ))}
      </div>
    </div>
  );
}
