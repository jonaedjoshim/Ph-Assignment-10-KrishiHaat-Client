import { redirect } from "next/navigation";

// Legacy route kept so old links (e.g. admin transaction "View order")
// keep working after the dashboard restructure.
export default async function LegacyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const query = await searchParams;
  redirect(
    query.orderId
      ? `/dashboard/user/orders?orderId=${query.orderId}`
      : "/dashboard/user/orders",
  );
}
