import { redirect } from "next/navigation";

export default function LegacyAllBatchesPage() {
  redirect("/dashboard/admin/batches");
}
