import { redirect } from "next/navigation";

export default function LegacyOperatorOrdersPage() {
  redirect("/dashboard/operator/my-batches");
}
