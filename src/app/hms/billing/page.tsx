import { redirect } from "next/navigation";
import { getHmsSession } from "@/lib/hms-auth";
import { getHmsInvoices } from "@/app/hms/phase2-actions";
import HmsShell from "@/components/hms/HmsShell";
import BillingClient from "@/components/hms/BillingClient";

export const dynamic = "force-dynamic";

export default async function HmsBillingPage({
  searchParams,
}: {
  searchParams: Promise<{
    name?: string;
    phone?: string;
    category?: string;
    item?: string;
    amount?: string;
  }>;
}) {
  const user = await getHmsSession();
  if (!user) redirect("/hms/login");

  const [invoices, sp] = await Promise.all([
    getHmsInvoices(),
    searchParams,
  ]);

  const prefill =
    sp.name || sp.phone || sp.item
      ? {
          name: sp.name || "",
          phone: sp.phone || "",
          category: sp.category || "OPD",
          item: sp.item || "Doctor Consultation",
          amount: sp.amount || "300",
        }
      : undefined;

  return (
    <HmsShell user={user}>
      <BillingClient
        initialInvoices={invoices}
        isAdmin={user.role === "admin"}
        prefill={prefill}
      />
    </HmsShell>
  );
}
