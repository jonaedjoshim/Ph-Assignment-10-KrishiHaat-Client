import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { PageTransition } from "@/components/site/page-transition";
import { requireSession } from "@/lib/session";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession("/dashboard");
  const role = session.user.role ?? "user";

  return (
    <DashboardShell
      role={role}
      userName={session.user.name ?? session.user.email}
      userImage={session.user.image ?? undefined}
    >
      <PageTransition>{children}</PageTransition>
    </DashboardShell>
  );
}
