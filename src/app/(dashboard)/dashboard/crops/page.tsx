import { redirect } from "next/navigation";

export default function LegacyCropsPage() {
  redirect("/dashboard/admin/crops");
}
