import { redirect } from "next/navigation";

import { requireSession, roleHome } from "@/lib/session";

export const instant = false;

export default async function DashboardEntryPage() {
  const session = await requireSession("/dashboard");
  redirect(roleHome(session.user.role ?? "user"));
}
