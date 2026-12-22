import { redirect } from "next/navigation";

// Assignment route table uses singular /payment/*; canonical page lives at
// /payments/* (what the server redirects to after SSLCommerz callbacks).
export default async function PaymentAliasPage({
  params,
}: {
  params: Promise<{ status: string }>;
}) {
  const { status } = await params;
  redirect(`/payments/${status}`);
}
